# Mogoj

A demo shop for computer parts. *Mogoj* (মগজ) is Bangla for brain, and the shop is one: a mainboard drawn to scale, where every slot is a department. Tell it what is in your PC and the board becomes yours. From then on every page shows what goes in, what does not, and why.

**Live:** https://shrohan2003.github.io/mogoj/

![Home page](docs/home.jpg)

| Your PC | A part and its notch | Phone |
| --- | --- | --- |
| ![Shop with the visitor's board](docs/shop.jpg) | ![Product page](docs/part.jpg) | ![Phone](docs/phone.jpg) |

Mogoj is a concept project and an invented brand, not a real shop. Checkout works from start to finish, but the last button shows a message instead of placing an order. Nothing typed into the form is sent or stored.

## What it does

- **The board is the menu.** Touch a slot: a part clicks in, and a current runs along the gold line to the text that explains it. On the pages of the mainboards every board explains itself this way, word by word.
- **My PC.** Four taps with pictures and help. The header then carries a small sign like "AM4, DDR4, 1 slot free", and the shop sorts itself.
- **Reasons, not only filters.** "This is DDR5. Your board takes DDR4. The notch sits in another place, it will not go in." The product page draws both notches, one above the other.
- **What should I upgrade?** Six problems, one first step, one second step, and the honest answer when buying nothing is better.
- **Build.** Eight choices, each one leaves only what fits the others. An open case shows the parts to scale, with the power they need and the room that is left. A build is a short link you can send, and a list you can print.
- **Words.** RAM, ROM, SSD and 23 more, explained like to a friend.
- 55 products, search in English and Bangla, filters, sorting, a wishlist and a bag that notices parts that do not go together.
- **Black board at night, green board by day.** The switch in the header is a slide switch, and the new solder mask runs over the page from one side to the other.

## Main decisions

**Everything is drawn in millimetres.** The parts are React components in `src/drawings`, written from their real sizes: a DDR4 stick is 133.35 mm long and its notch sits 72.25 mm from the end. `npm run draw` turns them into SVG files, one for night and one for day. They never reach the visitor as code, only as pictures.

**One table for the board.** `src/data/layouts.ts` knows where every socket, slot and line sits. The drawing uses it, and the page uses it too. So a stick lands exactly in its slot at every screen size, and the light runs exactly on the printed line.

**One set of rules.** `src/lib/fit.ts` answers for a PC that exists, `src/lib/build.ts` for one that is being put together. Both return a reason in plain words with every answer. They are pure functions with tests for the cases people really get wrong, and one test finishes a whole PC around every single part, so nothing here is a dead end.

**"I do not know" is an answer.** `null` in the data means that nobody has told us yet. Then the shop asks one more question instead of guessing.

**Pages first, script second.** Every page is prerendered. The tools live in files of their own that arrive quietly after the first page, so they still open when the connection breaks for a moment.

## Structure

```
src/data        products, words, the layout of boards and cases
src/drawings    all parts as components in millimetres (build time only)
src/lib         fit rules, builder, upgrade advice, search and filters, bag, saved state
src/components  the live board, trays, leader lines and shared parts
src/pages       one file per page
src/test        rules, builder, advice, shop and checkout tests
scripts         prerendering, and the subset of the two fonts
```

## Run it

Needs Node 22 or newer.

```bash
npm install
npm run dev        # draws the parts, then starts development
npm test           # tests
npm run build      # production build in dist/
npm run preview    # view the build
```

## Credits

All drawings are made for this project. The one photo, a real memory stick on the About page, is listed in [PHOTOS.md](PHOTOS.md). Typefaces: [Saira](https://github.com/Omnibus-Type/Saira) by Omnibus-Type and [Anek Bangla](https://github.com/EkType/Anek) by Ek Type, both under the SIL Open Font License.

Designed and built by [Shanjidul Hasan Rohan](https://shanjidul-rohan.netlify.app/). Code under the MIT licence.
