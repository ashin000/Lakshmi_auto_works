# Lekshmi Auto Electrical Works

A Tamil and English static website for the auto electrical workshop opposite RC Church on TVM Main Road, Kanjiracode, Kanyakumari.

## Pages

| File | What visitors can do |
| --- | --- |
| [index.html](index.html) | Browse the workshop introduction, photos and featured services. |
| [services.html](services.html) | Filter six services by symptom and select one for an enquiry. |
| [workshop.html](workshop.html) | Plan a visit and read answers about timing, location and estimates. |
| [contact.html](contact.html) | Check hours, copy the address, open directions and prepare a WhatsApp message. |

## Run locally

Use a current Node.js LTS release (20 or newer). There are no third-party npm dependencies.

```sh
npm ci
npm run dev
```

Open [the local site](http://127.0.0.1:4173/). To check the deployable files, stop the development server and run the following commands.

```sh
npm test
npm run build
npm run preview
```

## Deploy

Use a static host with the repository root as the working directory. Set the build command to `npm run build` and the publish directory to `dist`. The build copies all four HTML files, local fonts, images, icons, CSS and JavaScript. No API key or server process is required for production. Keep the relative paths intact for subdirectory hosting.

## Maintain the content

- Edit the English text in the HTML pages and the matching Tamil text in `data-ta` attributes. The language button saves only the language preference in local storage.
- Update hours in `js/workshop.js`, the schedule in `contact.html` and the structured data in `index.html` together. Times follow Asia/Kolkata. The [Justdial listing](https://www.justdial.com/Kanyakumari/Lekshmi-Auto-Electrical-Works-Opposite-Rc-Church-Kanjiracode/9999P4653-4653-180806105807-T4Q3_BZDET) gives ambiguous Sunday hours, so visitors are asked to call.
- The enquiry tool prepares text locally. Visitors copy the text and send it through the WhatsApp option on Justdial. The site does not submit or save enquiries or confirm appointments. The listing is used because a direct phone number has not been verified.
- The photographs are AI-generated illustrations of vehicle components and testing. Replace them in `assets/images` with approved business photos as available. Local Barlow Condensed and DM Sans web fonts include their SIL Open Font Licenses under `assets/fonts`.
