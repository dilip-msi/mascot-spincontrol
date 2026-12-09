import { fields } from "@keystatic/core";
import { background, buttonFields, imageField, richText } from "./fields";

/** Reusable page sections, used by the homepage and by pages with custom layouts. */
export const sections = fields.blocks(
  {
    heroBanner: {
      label: "Hero banner (image with title)",
      schema: fields.object({
        image: imageField("Image", "banners"),
        mobileImage: imageField("Phone image (optional)", "banners"),
        heading: fields.text({ label: "Title on the image" }),
        height: fields.integer({ label: "Height on desktop (px)", defaultValue: 513 }),
        aspectRatio: fields.number({
          label: "Shape on desktop (width ÷ height, optional)",
          description: "e.g. 2.78 for a wide banner. When set, it replaces the height above.",
        }),
        mobileAspectRatio: fields.number({ label: "Shape on phones (width ÷ height, optional)" }),
        darken: fields.checkbox({ label: "Darken the image (helps the title stand out)", description: "Adds a light black layer over the picture, as on the live site's banners.", defaultValue: true }),
      }),
    },
    pageHeader: {
      label: "Breadcrumb & page title",
      schema: fields.object({
        showTitle: fields.checkbox({
          label: "Show the page title",
          description: "Turn off when a banner above already shows the title.",
          defaultValue: true,
        }),
        showBreadcrumb: fields.checkbox({ label: "Show the breadcrumb", defaultValue: true }),
        spaceBelow: fields.checkbox({ label: "Space below the title", defaultValue: true }),
      }),
    },
    slideshow: {
      label: "Slideshow",
      schema: fields.object({
        autoplaySeconds: fields.integer({ label: "Seconds per slide (0 = no autoplay)", defaultValue: 5 }),
        slides: fields.array(
          fields.object({
            image: imageField("Image", "slideshow"),
            mobileImage: imageField("Mobile image (optional)", "slideshow"),
            alt: fields.text({ label: "Image description (for accessibility)" }),
            link: fields.text({ label: "Link (optional)" }),
          }),
          { label: "Slides", itemLabel: (p) => p.fields.alt.value || "Slide" },
        ),
      }),
    },
    featuredText: {
      label: "Section title",
      schema: fields.object({
        overline: fields.text({ label: "Small capitals line above the title (optional)" }),
        spaceAbove: fields.checkbox({ label: "Space above", defaultValue: true }),
        heading: fields.text({ label: "Title" }),
        text: fields.text({ label: "Text under the title (optional)", multiline: true }),
        style: fields.select({
          label: "Style",
          options: [
            { label: "Plain", value: "plain" },
            { label: "Large brown title on a grey band", value: "band" },
          ],
          defaultValue: "plain",
        }),
        spaceBelow: fields.checkbox({ label: "Space below", defaultValue: false }),
        background,
      }),
    },
    richText: {
      label: "Text",
      schema: fields.object({
        heading: fields.text({ label: "Heading" }),
        body: richText("Text", "sections"),
        align: fields.select({
          label: "Alignment",
          options: [
            { label: "Left", value: "left" },
            { label: "Centre", value: "center" },
          ],
          defaultValue: "left",
        }),
        width: fields.select({
          label: "Text width",
          options: [
            { label: "Full (1200px)", value: "full" },
            { label: "Narrow (650px)", value: "narrow" },
          ],
          defaultValue: "full",
        }),
        paragraphSpacing: fields.select({
          label: "Space between paragraphs",
          options: [
            { label: "Normal (one line)", value: "normal" },
            { label: "Wide (a blank line)", value: "wide" },
          ],
          defaultValue: "normal",
        }),
        spaceAbove: fields.checkbox({ label: "Space above", defaultValue: true }),
        spaceBelow: fields.checkbox({ label: "Space below", defaultValue: true }),
        highlight: fields.checkbox({ label: "Show the text in a brown box (white text)", defaultValue: false }),
        background,
      }),
    },
    imageWithText: {
      label: "Image with text",
      schema: fields.object({
        image: imageField("Image", "sections"),
        imagePosition: fields.select({
          label: "Image position",
          options: [
            { label: "Left", value: "left" },
            { label: "Right", value: "right" },
          ],
          defaultValue: "right",
        }),
        layout: fields.select({
          label: "Layout",
          options: [
            { label: "Wide image (2:1), text beside it", value: "wide" },
            { label: "Half and half (image 5:4), text centred", value: "half" },
            { label: "Centred 1000px column (image and text side by side)", value: "medium" },
          ],
          defaultValue: "wide",
        }),
        imageAspectRatio: fields.number({
          label: "Centred column: image shape on desktop (width ÷ height)",
          defaultValue: 1.7857,
        }),
        mobileAspectRatio: fields.number({
          label: "Half / centred: image shape on phones (width ÷ height)",
          defaultValue: 1,
        }),
        spaceAbove: fields.checkbox({ label: "Centred column: space above", defaultValue: false }),
        spaceBelow: fields.checkbox({ label: "Centred column: space below", defaultValue: false }),
        heading: fields.text({ label: "Heading" }),
        body: richText("Text", "sections"),
        ...buttonFields,
        background,
      }),
    },
    button: {
      label: "Button",
      schema: fields.object({
        label: fields.text({ label: "Label", validation: { isRequired: true } }),
        href: fields.text({ label: "Link", validation: { isRequired: true } }),
        style: fields.select({
          label: "Look",
          options: [
            { label: "Brown button (centred)", value: "button" },
            { label: "Underlined text link (left)", value: "link" },
          ],
          defaultValue: "button",
        }),
        size: fields.select({
          label: "Size",
          options: [
            { label: "Normal", value: "normal" },
            { label: "Small", value: "small" },
          ],
          defaultValue: "normal",
        }),
        spaceAbove: fields.checkbox({ label: "Space above", defaultValue: true }),
        spaceBelow: fields.checkbox({ label: "Space below", defaultValue: false }),
      }),
    },
    featuredCollection: {
      label: "Featured collection (carousel)",
      schema: fields.object({
        heading: fields.text({ label: "Heading (defaults to the collection title)" }),
        collection: fields.relationship({ label: "Collection", collection: "collections" }),
        limit: fields.integer({ label: "Number of services to show", defaultValue: 8 }),
        background,
      }),
    },
    collectionList: {
      label: "Collection list",
      schema: fields.object({
        heading: fields.text({ label: "Heading" }),
        style: fields.select({
          label: "Style",
          options: [
            { label: "Small thumbnails in a row", value: "thumbnails" },
            { label: "Large tiles (3 per row)", value: "tiles" },
          ],
          defaultValue: "thumbnails",
        }),
        collections: fields.multiRelationship({ label: "Collections", collection: "collections" }),
        background,
      }),
    },
    featuredBlog: {
      label: "Featured blog posts",
      schema: fields.object({
        heading: fields.text({ label: "Heading" }),
        blog: fields.relationship({ label: "Blog", collection: "blogs" }),
        limit: fields.integer({ label: "Number of posts to show", defaultValue: 3 }),
        background,
      }),
    },
    testimonials: {
      label: "Testimonials (carousel)",
      schema: fields.object({
        heading: fields.text({ label: "Heading" }),
        buttonLabel: fields.text({ label: "Button label (optional)", defaultValue: "Leave a Review" }),
        buttonLink: fields.text({ label: "Button link (optional)" }),
        items: fields.array(
          fields.object({
            photo: imageField("Photo", "testimonials"),
            name: fields.text({ label: "Name" }),
            company: fields.text({ label: "Company" }),
            quote: fields.text({ label: "Quote", multiline: true }),
          }),
          { label: "Testimonials", itemLabel: (p) => p.fields.name.value || "Testimonial" },
        ),
      }),
    },
    video: {
      label: "YouTube video",
      schema: fields.object({
        heading: fields.text({ label: "Heading" }),
        youtubeUrl: fields.url({ label: "YouTube URL" }),
        ...buttonFields,
      }),
    },
    videoFile: {
      label: "Uploaded video (MP4)",
      schema: fields.object({
        src: fields.file({
          label: "Video file (MP4, under 25 MB)",
          directory: "public/videos",
          publicPath: "/videos/",
        }),
        autoplay: fields.checkbox({ label: "Play automatically (muted, looping)", defaultValue: true }),
      }),
    },
    videoGrid: {
      label: "YouTube video grid",
      schema: fields.object({
        heading: fields.text({ label: "Heading" }),
        style: fields.select({
          label: "Style",
          options: [
            { label: "Cards with a brown title bar", value: "cards" },
            { label: "Plain videos", value: "plain" },
            { label: "Small squares (300px)", value: "squares" },
          ],
          defaultValue: "cards",
        }),
        columns: fields.integer({ label: "Videos per row", defaultValue: 4 }),
        videos: fields.array(
          fields.object({
            title: fields.text({ label: "Title" }),
            youtubeUrl: fields.url({ label: "YouTube URL" }),
          }),
          { label: "Videos", itemLabel: (p) => p.fields.title.value || "Video" },
        ),
      }),
    },
    logoGrid: {
      label: "Logos (clients)",
      schema: fields.object({
        heading: fields.text({ label: "Heading" }),
        layout: fields.select({
          label: "Layout",
          options: [
            { label: "Carousel", value: "carousel" },
            { label: "Grid", value: "grid" },
          ],
          defaultValue: "carousel",
        }),
        autoplaySeconds: fields.integer({ label: "Carousel: seconds per move (0 = off)", defaultValue: 8 }),
        logos: fields.array(
          fields.object({
            image: imageField("Logo", "logos"),
            name: fields.text({ label: "Name (used as alt text)" }),
            link: fields.text({ label: "Link (optional)" }),
          }),
          { label: "Logos", itemLabel: (p) => p.fields.name.value || "Logo" },
        ),
      }),
    },
    team: {
      label: "Team members",
      schema: fields.object({
        heading: fields.text({ label: "Heading" }),
        firstPhotoSide: fields.select({
          label: "First photo on the",
          description: "Photos then alternate sides.",
          options: [
            { label: "Right", value: "right" },
            { label: "Left", value: "left" },
          ],
          defaultValue: "right",
        }),
        members: fields.array(
          fields.object({
            photo: imageField("Photo", "team"),
            photoAspect: fields.number({
              label: "Photo shape (width ÷ height)",
              description: "1 = square, 0.83 = portrait. The photo is cropped to this shape.",
              defaultValue: 1,
            }),
            photoAspectMobile: fields.number({ label: "Photo shape on phones (optional)" }),
            name: fields.text({ label: "Name" }),
            role: fields.text({ label: "Role (one line each)", multiline: true }),
            bio: fields.text({ label: "Bio", multiline: true }),
            linkedin: fields.url({ label: "LinkedIn URL" }),
          }),
          { label: "Members", itemLabel: (p) => p.fields.name.value || "Member" },
        ),
      }),
    },
    accordion: {
      label: "Accordion (claims / FAQ)",
      schema: fields.object({
        heading: fields.text({ label: "Heading" }),
        width: fields.select({
          label: "Width",
          options: [
            { label: "Full (1200px)", value: "full" },
            { label: "Medium (800px)", value: "medium" },
          ],
          defaultValue: "full",
        }),
        spaceAbove: fields.checkbox({ label: "Space above", defaultValue: false }),
        spaceBelow: fields.checkbox({ label: "Space below", defaultValue: true }),
        items: fields.array(
          fields.object({
            title: fields.text({ label: "Row title", validation: { isRequired: true } }),
            highlight: fields.text({ label: "Bold line (e.g. claim wording)" }),
            body: fields.text({ label: "Text", multiline: true }),
            linkLabel: fields.text({ label: "Link label" }),
            linkHref: fields.text({ label: "Link" }),
          }),
          { label: "Rows", itemLabel: (p) => p.fields.title.value || "Row" },
        ),
      }),
    },
    map: {
      label: "Google Map",
      schema: fields.object({
        embedUrl: fields.url({
          label: "Google Maps embed URL",
          description: "Google Maps → Share → Embed a map → copy the src=\"…\" address.",
        }),
        height: fields.integer({ label: "Height (px)", defaultValue: 450 }),
      }),
    },
    jobList: {
      label: "Job openings (from Careers → Jobs)",
      schema: fields.object({
        emptyText: fields.text({
          label: "Text when there are no openings",
          defaultValue: "There are no open positions right now.",
        }),
        note: richText("Text below the list (e.g. where to send a resume)", "sections"),
      }),
    },
    campaign: {
      label: "Campaign (logo, badge title, text, button)",
      schema: fields.object({
        logo: imageField("Logo above the title (optional)", "sections"),
        badge: fields.text({ label: "Title in a brown badge (e.g. #MakeBeautySafeInIndia)" }),
        body: richText("Text (centred)", "sections"),
        buttonLabel: fields.text({ label: "Button label" }),
        buttonLink: fields.text({ label: "Button link" }),
      }),
    },
    imageGrid: {
      label: "Image grid (pictures with titles)",
      schema: fields.object({
        heading: fields.text({ label: "Heading" }),
        columns: fields.integer({ label: "Pictures per row on desktop", defaultValue: 3 }),
        mobileColumns: fields.integer({ label: "Pictures per row on phones", defaultValue: 2 }),
        shape: fields.select({
          label: "Picture shape",
          options: [
            { label: "Square", value: "square" },
            { label: "Landscape (3:2)", value: "landscape" },
          ],
          defaultValue: "square",
        }),
        imageWidth: fields.integer({ label: "Picture width in px (0 = full column)", defaultValue: 0 }),
        spaceAbove: fields.checkbox({ label: "Space above", defaultValue: false }),
        spaceBelow: fields.checkbox({ label: "Space below", defaultValue: false }),
        items: fields.array(
          fields.object({
            image: imageField("Picture", "sections"),
            title: fields.text({ label: "Title" }),
            subtitle: fields.text({ label: "Subtitle (bold italic, optional)" }),
            text: fields.text({ label: "Text (optional)", multiline: true }),
          }),
          { label: "Pictures", itemLabel: (p) => p.fields.title.value || "Picture" },
        ),
      }),
    },
    youtubeShorts: {
      label: "YouTube Shorts (2 per row)",
      schema: fields.object({
        channelName: fields.text({ label: "Channel name" }),
        channelUrl: fields.url({ label: "Channel URL" }),
        shorts: fields.array(
          fields.object({
            title: fields.text({ label: "Title" }),
            youtubeUrl: fields.url({ label: "YouTube Shorts URL" }),
          }),
          { label: "Shorts", itemLabel: (p) => p.fields.title.value || "Short" },
        ),
      }),
    },
    form: {
      label: "Form",
      schema: fields.object({
        heading: fields.text({ label: "Heading" }),
        formId: fields.select({
          label: "Which form",
          options: [
            { label: "Contact", value: "contact" },
            { label: "Download brochure", value: "brochure" },
            { label: "Volunteer", value: "volunteer" },
            { label: "Pledge with us", value: "pledge" },
            { label: "Clients enquiry", value: "clients" },
          ],
          defaultValue: "contact",
        }),
        popup: fields.checkbox({
          label: "Show in a popup when the page opens",
          description: "Like the Clients page: the form opens over the page; visitors can close it.",
          defaultValue: false,
        }),
      }),
    },
  },
  { label: "Sections" },
);
