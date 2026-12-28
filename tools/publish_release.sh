#!/bin/bash
# LARES  |  Copyright (c) 2026 Yannie D. Forest. All rights reserved.
# NO LICENCE IS GRANTED. See LICENCE.txt.
#
# Puts the finished app on this repository's Releases page, under the one
# release "<app name> for <platform> (latest build)", replacing older copies
# of the same files. The cloud build runs it; you do not.
#   tools/publish_release.sh <platform> <file> <name on the Releases page> [<file> <name> ...]
# The app's name comes from APP_NAME (the workflow reads it from app.json).
# LARES_BUILD is the build number; LARES_CHIP names the Mac (Intel or Apple
# silicon); LARES_RUNS_ON says the oldest system the build runs on.
set -euo pipefail
if [ $# -lt 3 ] || [ $((($# - 1) % 2)) -ne 0 ]; then
  echo "usage: publish_release.sh <platform> <file> <name> [<file> <name> ...]" >&2
  exit 2
fi
PLATFORM="$1"; shift
TAG="latest"
APP="${APP_NAME:-Lares}"
# 28 December 2026: its name carries the version and the day of this build, so the newest build is seen as the newest at once (the owner,
# of Ingenium's release, whose name had no version and whose date was its first: "the Ingenium new builds are still not on GitHub").
_VF="${INGENIUM_VERSION:-${INGENIUM_BUILD:-${LARES_BUILD:-}}}"
_V=""; [ -z "$_VF" ] || _V=" $(printf '%s' "$_VF" | cut -d. -f1-2)"
_DAY="$(( 10#$(date -u +%d) )) $(LC_ALL=C date -u +%B) $(date -u +%Y)"
TITLE="$APP$_V for $PLATFORM (latest build, $_DAY)"
NOTES_FILE="${RUNNER_TEMP:-/tmp}/notes.md"
# Android installs an update over an app only when both are signed with the same key, the owner's own (SIGNING.md)
if [ "${LARES_OWN_KEY:-}" = yes ]; then
  APK_NOTE="A newer one installs over the older one and keeps its settings."
else
  APK_NOTE="Each build is signed with a key made for it alone, so remove the Lares (or Nexus) that is there first; its sign-in and choices on that device go with it. SIGNING.md in this repository says how the owner ends this."
fi

git tag -f "$TAG" "$GITHUB_SHA"
if ! git push -f origin "refs/tags/$TAG"; then
  echo "(the tag could not be moved, so the release stays where it is; the files are still replaced)"
  git tag -d "$TAG" > /dev/null 2>&1 || true
fi
if ! gh release view "$TAG" > /dev/null 2>&1; then
  gh release create "$TAG" --title "$TITLE" --notes "Building..." --latest \
    || { git fetch -q origin "refs/tags/$TAG:refs/tags/$TAG" 2>/dev/null || true; gh release view "$TAG" > /dev/null 2>&1; } \
    || { echo "::error::the release '$TAG' could not be made"; exit 1; }
fi
# 0.11: the files of the app's former name (Nexus) leave the release, so that only the files of Lares are offered
OLD="$(gh release view "$TAG" --json assets --jq '.assets[].name' 2>/dev/null | grep '^Nexus-' || true)"
while IFS= read -r old; do
  if [ -n "$old" ]; then gh release delete-asset "$TAG" "$old" -y || true; fi
done <<< "$OLD"
echo "### Published to Releases" >> "$GITHUB_STEP_SUMMARY"
THIS_RUN=""
while [ $# -gt 0 ]; do
  FILE="$1"; NAME="$2"; shift 2
  if [ "$(basename "$FILE")" != "$NAME" ]; then cp "$FILE" "${RUNNER_TEMP:-/tmp}/$NAME"; FILE="${RUNNER_TEMP:-/tmp}/$NAME"; fi
  ok=0
  for i in 1 2 3 4; do
    if gh release upload "$TAG" "$FILE" --clobber; then ok=1; break; fi
    echo "upload attempt $i failed; trying again"; sleep $((i * 20))
  done
  [ "$ok" = 1 ] || { echo "::error::$NAME could not be uploaded"; exit 1; }
  THIS_RUN="$THIS_RUN$NAME"$'\n'
  URL="https://github.com/${GITHUB_REPOSITORY}/releases/latest/download/${NAME}"
  echo "Published: $URL"
  echo "* [$NAME]($URL)" >> "$GITHUB_STEP_SUMMARY"
done

# the Mac release holds two apps (Intel, Apple silicon), built one after the other; each keeps its own build line
PREV="$(gh release view "$TAG" --json body --jq .body 2>/dev/null || true)"
WHO="${LARES_CHIP:-$PLATFORM}"
BUILDS="$(printf '%s\n' "$PREV" | grep '^\* Build ' | grep -v -F "($WHO)" || true)"
if [ -n "${LARES_BUILD:-}" ]; then
  LINE="* Build **${LARES_BUILD}** ($WHO), from \`${GITHUB_SHA:0:7}\`"
  [ -n "${LARES_RUNS_ON:-}" ] && LINE="$LINE: runs on ${LARES_RUNS_ON}"
  BUILDS="$(printf '%s\n%s\n' "$BUILDS" "$LINE" | sed '/^$/d' | sort)"
fi
ALL="$( (gh release view "$TAG" --json assets --jq '.assets[].name' 2>/dev/null || true; printf '%s' "$THIS_RUN") | sed '/^$/d' | sort -u)"
{
  echo "$APP for $PLATFORM, built from \`${GITHUB_SHA:0:7}\` on branch \`${GITHUB_REF_NAME}\`. This is $APP 0.17. New in it: its own Author Studio, from its key in the top bar, to change the words, the place or the look of any part of $APP; any change can be taken back and versions kept, and the household's devices, people, copies and record are never changed by it. From 0.15: the device as part of the lock. For whoever opens straight away, the key to their space no longer lies beside it: the device's own protected store seals it, so a copy of $APP's files opens nothing elsewhere. This is done by itself at the first start, and the owner's next going in changes their keys; an older $APP then no longer opens that space, so update rather than go back. On a phone or a tablet, whoever wishes may also have their passkey open their space only on that device, and only after their face, a finger or the device's code: press your name in the top bar, where the row says which. $APP needs none of them, and the recovery sheet comes first. Security, in the side bar, says what store the device has. It has been tried on GitHub's own computers, not yet on a real phone or tablet. From 0.14, on a Mac or a Windows computer: hardware keys, for whoever chooses to use one. $APP needs none, and without one everything is as it was. Whoever wishes adds one under their name, My hardware keys, where Lares also says how to prepare it (a YubiKey of the 5 series, version 5.3 or later). Their passkey then opens their space only with that key in the computer and its PIN, and taking the key out locks $APP. The recovery sheet comes first: with the ten words, it is the way back should the keys be lost. On every device, what opens a space (which sheet, which keys) is now sealed with it, so that someone who can change the files cannot take a sheet away unseen. This is done the first time each passkey is given, and an older $APP then no longer opens that space: update each device rather than going back. The hardware key has been tried with keys made of software only, not yet with a real one. From 0.13, the recovery sheet: a second paper with a key of its own, without which the ten words open nothing. To make it, go in, press your name in the top bar, then My recovery sheet. Lares shows the key once, in four rows, to print or to write by hand, and keeps no copy. Until it is made, the ten words open a space alone, as before. One sheet serves several devices, by its open code. Whenever a passkey, the ten words or the sheet changes, the space is sealed with a new key, so an older copy of its files opens nothing kept since. Keep the sheet and the ten words in two places: whoever loses the passkey and either paper cannot open their space again. From 0.12, the sign-in is made stronger. Coming from 0.11 or older, the owner goes in first, once, and the household is moved over. A passkey shorter than twelve characters, or one easily guessed, opens its space one last time and is then replaced by a stronger one; Lares can suggest five words. Each person with a passkey then needs five first-time words from the owner, once: the owner makes them under People, with New first-time words. Those who open straight away go on as before. Since 0.12, each level (A little, Some, All of it) has a key of its own, and what a room is to keep is sealed so that only one who holds that key opens it; the household's list is numbered as well as signed, so that another's list, or an older one, put in its place is refused, and the owner puts the right one back with one key; passkeys and words are stretched with Argon2id, which makes each guess work through many megabytes of memory; the ten words open a space once, and are then replaced; Change my passkey is in the person menu; the page runs only the scripts it was built with and can ask nothing of any address; and on iPhone and iPad it can no longer be inspected from a Mac. What this does not do: someone who can change every file Lares keeps on a device can still empty it, or put the whole of an earlier day back. From 0.11, Nexus is called Lares, everywhere: install it over Nexus, and it keeps its people and its choices. On a Mac, drag Lares to Applications, open it once, then move Nexus to the Bin; on Windows the installer replaces Nexus; on iPhone and iPad, Lares installs over Nexus. From 0.10, the sign-in checks each of the ten words, names the one that is wrong, and tells when Caps Lock is on. From 0.9, the Guide is a page of its own, with a guided tour. At its head lies an open golden book: its left page lists the tour's chapters, and its right page the chapter to take next, with a gold plaque that begins the tour or carries it on. Below are the tour, chapter by chapter; what is new, version by version; and a part for every room and every part of Lares, under a divider tab for each group of the side bar, each with Show me, which starts the tour there, and a key that opens it. Help, and F1, open the Guide at the part of the room in hand, and the door has Take the tour beside Read the Guide. The tour walks through Lares itself, in nine chapters: a ring goes round each part it speaks of, and a card beside it says what the part is, in plain words; the arrows go on and back, Escape ends it, and when it ends everything it pressed is put back as it was. It goes only to the rooms the person in may reach, and each person's place in it is kept with their look, sealed in their own space. From 0.8, $APP has its own sign-in, with its people and their levels of access. At the first start the door has one star, You, which makes Lares yours: a name, a passkey of twelve characters or more, and ten words shown once, to keep on paper for the day the passkey is forgotten; or Not now, to look around first, with nothing sealed. The owner adds up to four more people under People, each at a level (A little, Some or All of it), each with a passkey of their own, chosen the first time they go in, or, at A little only, opening straight away. Each person's look and choices are sealed in a space of their own with a data key of their own (AES-GCM-256), which their passkey opens; the household's list is signed with the owner's key (ECDSA P-256), so only the owner adds someone or changes a level, and a list changed outside Lares is found out. Lares locks itself after 5, 15 or 30 minutes away (15 unless chosen; not for one who opens straight away), and five wrong passkeys in a row bring half a minute's wait for that person. What the sign-in seals today is each person's look and choices; the rooms still show the example home. From 0.7, the sphere door and the vault door stand whole in the window, without scrolling, at every size checked but the smallest window the app allows on a computer and a phone turned on its side (the figure gives up height first, then the gaps between the door's parts close up); the page carries the licence of its letters beside them; and THIRD_PARTY_NOTICES.txt names each work of others the app carries, with its licence. From 0.6, under Alerts, the name beside each switch turns it when pressed, as a label does, and in Backups the device a restore comes from is a key to the list of devices. From 0.5, each room in the side bar is drawn whole, as Home is, with its readings, its keys and its panels, whose lines are keys; Home's keys lead to their rooms; Settings gathers the choices offered today; and Display stays open while its choices are pressed. Its door at the start comes in three designs, chosen under Display: the constellation, which is the door unless another is chosen, the sphere and the vault (each person of the home a star, a jewel or a medallion). The knot in the top bar opens the door again, and, until Lares is made yours, a switch on the door opens the app straight to Home instead. It shows an example home. Its services (backups, devices, the family home) are being built."
  echo
  if [ -n "$BUILDS" ]; then
    printf '%s\n' "$BUILDS"
    echo
  fi
  echo "| File | What it is | How to install |"
  echo "| --- | --- | --- |"
  while IFS= read -r n; do
    [ -n "$n" ] || continue
    case "$n" in
      *-Mac-Apple-Silicon.zip) echo "| **$n** | **Start here** for Macs with Apple silicon (M1 and later, such as a Mac mini or a recent MacBook) | Unzip it and drag $APP to Applications. The first time, right-click it and choose Open (on macOS 15, open System Settings, Privacy and Security, and choose Open Anyway). MACOS_IF_BLOCKED.txt has the details. |" ;;
      *-Mac-Intel.zip) echo "| **$n** | **Start here** for Intel Macs | As for Apple silicon. |" ;;
      MACOS_IF_BLOCKED.txt) echo "| $n | What to do if the Mac will not open the app | Read it. |" ;;
      *-Setup.exe) echo "| **$n** | **Start here** for Windows 10 and 11: the installer. It needs nothing on the PC (no Python, no administrator password). | Double-click it. If SmartScreen warns, choose More info, then Run anyway. It puts $APP on the Desktop and in the Start menu; Settings, Apps can remove it. Run a newer one to update. |" ;;
      *-Windows-portable.zip) echo "| $n | The same app as one program, with nothing to install | Unzip it and double-click $APP.exe. |" ;;
      *-iPhone-iPad-unsigned.ipa) echo "| **$n** | **Start here** for iPhone and iPad (iOS 16.4 or newer) | Apple lets an app from outside the App Store install only once it is signed: sign it with your Apple ID (Sideloadly or AltStore). INSTALL_MOBILE.md in this repository has the steps. |" ;;
      *-Android-Fire.apk) echo "| **$n** | **Start here** for Amazon Fire tablets and Android phones and tablets (Android 7 or newer) | Open it on the device and allow installing from this source when asked. $APK_NOTE |" ;;
      *) echo "| $n | | |" ;;
    esac
  done <<< "$ALL"
  echo
  echo "Each file carries GitHub's own signed record of the build that made it (from 0.12). To check one, with GitHub's command line tool: \`gh attestation verify FILE -R ${GITHUB_REPOSITORY}\`."
  echo
  echo "The app runs on the device alone. It keeps its settings on the device, and sends nothing anywhere."
} > "$NOTES_FILE"
gh release edit "$TAG" --title "$TITLE" --notes-file "$NOTES_FILE" --latest

# 28 December 2026: GitHub shows a release under the day it was first published, though its files are replaced at every build, so the
# Releases page and the repository's front page showed a day weeks old. The first build of each day publishes it again (a draft for a
# moment, then published and marked the latest, as before), so the day shown is the newest build's. The links to its files stay the same.
RID="$(gh api "repos/$GITHUB_REPOSITORY/releases/tags/$TAG" --jq .id 2>/dev/null || true)"
PUB="$(gh api "repos/$GITHUB_REPOSITORY/releases/tags/$TAG" --jq .published_at 2>/dev/null || true)"
if [ -n "$RID" ] && [ "${PUB:0:10}" != "$(date -u +%Y-%m-%d)" ]; then
  if gh api -X PATCH "repos/$GITHUB_REPOSITORY/releases/$RID" -F draft=true > /dev/null 2>&1; then
    back=0
    for i in 1 2 3 4 5 6; do
      if gh api -X PATCH "repos/$GITHUB_REPOSITORY/releases/$RID" -F draft=false -f make_latest=true > /dev/null 2>&1; then back=1; break; fi
      echo "the release could not be published again (attempt $i); trying again"; sleep $((i * 5))
    done
    if [ "$back" = 1 ]; then
      echo "* The release \"$TITLE\" is shown under today's date" >> "${GITHUB_STEP_SUMMARY:-/dev/null}"
    else
      echo "::error::The release '$TAG' was left as a draft: on the Releases page, open it and press Publish release"; exit 1
    fi
  fi
fi
