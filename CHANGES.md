# Changes

## Fixed
- The build failed: `components/dressroom/ShowroomScene.jsx` was missing. It has been written from scratch.
- Online orders were saved as "Paid" although no payment gateway is connected. They are now "Awaiting payment".
- `/api/imagekit-auth` signed uploads for anyone. It now requires a signed-in Firebase admin.
- Admin login no longer pre-fills an email and password.
- Signed-in orders now carry `userId`, which `firestore.rules` requires.
- Coupons now respect expiry, and minimum spend after the bag changes.
- Plan items added to the bag use their own photo. Search prices follow the chosen currency.
- Hero slide photos (editable in admin) are now actually shown.

## 3D Dressroom
Procedural abayas (4 cuts, 5 sleeve styles, weaves, embroidery, sheila, belt, zip, motif, neck label),
drag to rotate, pinch/scroll to zoom, wind sway, studio shadows, renders only when something changes.
These are stylised previews, not scans of the real garments.

## Speed
- First-load JS on most pages: about 245-251 kB before, 115-125 kB after (the original was measured with a stub scene).
- Images: 3.6 MB to 0.9 MB. Firebase loads only when configured. Removed framer-motion and drei.

## UI / UX
Mobile header and hero, swipeable hero and product photos, scrolling category chips, drawers with
scroll lock / Escape / focus handling, form autofill, readable gold text, larger tap targets,
reduced-motion support.

## Still to do before launch
- Connect a real payment gateway.
- Guest orders are saved only in the customer's browser (Firestore rules require sign-in).
  They reach you only if the customer sends the WhatsApp message.
- Replace or remove the hard-coded reviews and "4.9 / 5 Verified" rating unless they are real.
- Demo orders, a demo address and a demo Google sign-in are still in the code.
- Fonts could not load in the test environment; check typography on your own deploy.
