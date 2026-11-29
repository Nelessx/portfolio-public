---
title: "Saving a file without losing it"
excerpt: "If an app crashes halfway through a save, the file can be left half-written. Here is the small C# helper my calendar app uses so a save never costs data."
track: notes
publishedAt: 2026-10-30
tags: [.NET, C#, Reliability]
---

My Nepali Calendar app keeps your events and settings in two small JSON files, `events.json` and `appsettings.json`. Saving one looks simple: `File.WriteAllText(path, json)`.

The problem is what happens if the app crashes, or the power cuts out, halfway through that write. The only copy of the file is left cut short and unreadable, and the events are gone without any warning.

## Write, then swap

The fix is to never write over the real file directly. A small helper, `AtomicFile`, saves in two steps:

1. Write the whole file to a temporary copy, `events.json.tmp`.
1. Swap it into place with `File.Replace`, which keeps the old version as `events.json.bak`.

Simplified, the helper looks like this:

```csharp
public static void WriteAllText(
    string path, string content)
{
    var temp = path + ".tmp";
    var bak = path + ".bak";

    // 1. Write it all to a temp copy.
    File.WriteAllText(temp, content);

    // 2. Swap it in; the old file
    //    is kept as the .bak copy.
    if (File.Exists(path))
        File.Replace(temp, path, bak);
    else // first save
        File.Move(temp, path);
}
```

If the app dies during step 1, only the temporary copy is damaged. The real file is never half-written.

## Reading it back

The matching reader, `ReadAllTextWithRecovery`, reads the main file and falls back to the `.bak` copy if the main one is missing or unreadable. The app logs that it recovered and carries on.

Five small xUnit tests cover it, including one that deletes the main file to simulate a lost save and checks that the backup comes back.

See [AtomicFile.cs on GitHub](https://github.com/Nelessx/CalanderAppWin/blob/HEAD/CalanderAppWin/Services/AtomicFile.cs), or the [Nepali Calendar project page](/development/nepali-calendar).
