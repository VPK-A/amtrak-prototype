
## Location indicators and approximate alert, from the Sprint 4 gallery (2026-12-11)
- Figma ST.10 precise (211:116960): your location is a 12px red dot (red-700) inside a 22px ring, black at 20% with a 1px neutral-500 stroke.
- Figma ST.10 approximate (211:116826): a circle sized to the location's accuracy, with the same fill and stroke and no center dot.
- Figma ST.3 "location is approximate" (211:116423): the note is now an info Alert above List and Map. It has the Use precise location link and a close button, and closing it hides it for the session (`V().approxAlertOff`). It still shows only when the order could be wrong (the two closest stations are within the location's uncertainty). The list header stays "Stations in your area · within 20 mi", with distances reading "About".
- The station list card stroke was checked against ST.1 and ST.3: it is border/subtle (#ded7d2), which the prototype already uses.
