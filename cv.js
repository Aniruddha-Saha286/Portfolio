(() => {
  window.createPortfolioCV = async function (data) {
    const { PDFDocument, PageSizes, StandardFonts, grayscale, rgb } = window.PDFLib;
    const document = await PDFDocument.create();
    document.setTitle(data.name + " - CV");
    document.setAuthor(data.name);
    document.setSubject("Curriculum vitae");
    document.setLanguage("en");

    const regular = await document.embedFont(StandardFonts.Helvetica);
    const bold = await document.embedFont(StandardFonts.HelveticaBold);
    const [pageWidth, pageHeight] = PageSizes.A4;
    const margin = 46;
    const maxWidth = pageWidth - 2 * margin;

    const styles = {
      name: { size: 24, leading: 30, color: grayscale(0.08), font: bold },
      heading: { size: 10.5, leading: 17, color: rgb(0.19, 0.37, 0.31), font: bold },
      body: { size: 10, leading: 13, color: grayscale(0.12), font: regular },
      detail: { size: 9.5, leading: 12.5, color: grayscale(0.24), font: regular },
    };

    function paragraph(parts, style = styles.body, availableWidth = maxWidth) {
      const lines = [];
      let runs = [];
      let width = 0;
      let space;

      function finishLine() {
        if (runs.length) lines.push({ runs, style });
        runs = [];
        width = 0;
        space = null;
      }

      function append(text, font) {
        const previous = runs.at(-1);
        if (previous && previous.font === font) {
          width -= previous.width;
          previous.text += text;
          previous.width = font.widthOfTextAtSize(previous.text, style.size);
          width += previous.width;
        } else {
          const runWidth = font.widthOfTextAtSize(text, style.size);
          runs.push({ text, font, width: runWidth });
          width += runWidth;
        }
      }

      for (const part of parts) {
        const font = part.bold ? bold : style.font;
        // Normalize spaces and punctuation that vary across source editors.
        const text = part.text.replace(/[\u2010-\u2015]/g, "-").replace(/\u00a0/g, " ");
        for (const token of text.match(/\s+|\S+/g) || []) {
          if (/^\s/.test(token)) {
            space = { font };
            continue;
          }

          const wordWidth = font.widthOfTextAtSize(token, style.size);
          const spaceWidth = space ? space.font.widthOfTextAtSize(" ", style.size) : 0;
          if (runs.length && width + spaceWidth + wordWidth > availableWidth) finishLine();
          if (space && runs.length) append(" ", space.font);
          space = null;

          if (wordWidth <= availableWidth) {
            append(token, font);
          } else {
            for (const character of token) {
              if (width + font.widthOfTextAtSize(character, style.size) > availableWidth) finishLine();
              append(character, font);
            }
          }
        }
      }
      finishLine();
      return lines;
    }

    function line(text, style) {
      return paragraph([{ text }], style);
    }

    function separated(parts) {
      return parts.filter((part) => part?.text).flatMap((part, index) =>
        index ? [{ text: "  |  " }, part] : [part],
      );
    }

    let page = document.addPage(PageSizes.A4);
    let top = pageHeight - margin;

    function nextPage() {
      page = document.addPage(PageSizes.A4);
      top = pageHeight - margin;
    }

    function drawGroup(lines, gap = 0) {
      const height = lines.reduce((sum, item) => sum + item.style.leading, 0);
      const minimum = height <= pageHeight - 2 * margin
        ? height
        : lines.slice(0, 2).reduce((sum, item) => sum + item.style.leading, 0);

      if (top - gap - minimum < margin && top < pageHeight - margin) nextPage();
      if (top < pageHeight - margin) top -= gap;

      for (const { runs, style } of lines) {
        if (top - style.leading < margin) nextPage();

        let x = margin;
        const y = top - style.size;
        for (const run of runs) {
          page.drawText(run.text, { x, y, font: run.font, size: style.size, color: style.color });
          x += run.width;
        }
        top -= style.leading;
      }
    }

    function section(title, groups, rowGap) {
      if (!groups.length) return;
      const [first, ...rest] = groups;
      drawGroup([...line(title.toUpperCase(), styles.heading), ...first], 10);
      rest.forEach((group) => drawGroup(group, rowGap));
    }

    const email = data.contacts.find((contact) => contact.url.startsWith("mailto:"));
    const profiles = data.contacts.filter((contact) => contact !== email);
    const image = await new Promise((resolve, reject) => {
      const photo = new Image();
      photo.onload = () => resolve(photo);
      photo.onerror = () => reject(new Error("Could not load the CV photo"));
      photo.src = data.cvPhoto;
    });
    const canvas = window.document.createElement("canvas");
    canvas.width = 240;
    canvas.height = 280;
    const context = canvas.getContext("2d");
    // Crop the original square photo around the face and shoulders.
    context.drawImage(image, image.naturalWidth * 0.14, image.naturalHeight * 0.33,
      image.naturalWidth * 0.59, image.naturalHeight * 0.645, 0, 0, 240, 280);
    const portrait = await document.embedJpg(canvas.toDataURL("image/jpeg", 0.9));
    page.drawImage(portrait, { x: pageWidth - margin - 68, y: top - 79, width: 68, height: 79 });

    drawGroup([
      ...paragraph([{ text: data.name }], styles.name, maxWidth - 82),
      ...paragraph([{ text: data.role }], styles.detail, maxWidth - 82),
      ...paragraph(separated([{ text: data.location }, email && { text: email.value }]), styles.detail, maxWidth - 82),
      ...paragraph(separated(profiles.map(({ value }) => ({ text: value }))), styles.detail, maxWidth - 82),
    ]);
    top = Math.min(top, pageHeight - margin - 87);
    page.drawLine({ start: { x: margin, y: top }, end: { x: pageWidth - margin, y: top }, thickness: 0.7, color: grayscale(0.7) });

    section("Education", data.education.map((item) => [
      ...paragraph([{ text: item.institution, bold: true }]),
      ...paragraph(separated([{ text: item.qualification }, { text: item.status }]), styles.detail),
      ...(item.details ? line(item.details, styles.detail) : []),
    ]), 4);

    section("Technical Skills", data.skills.map((skill) =>
      paragraph([{ text: skill.category + ": ", bold: true }, { text: skill.items.join(", ") }]),
    ), 1);

    function experienceEntry(item) {
      return [
        ...paragraph(separated([
          { text: item.title, bold: true },
          { text: item.organization },
          { text: item.status },
        ])),
        ...line(item.description),
      ];
    }

    section("Experience", data.experience.map(experienceEntry), 6);

    section("Technical Projects", data.projects.map((project) => [
      ...paragraph([{ text: project.name, bold: true }]),
      ...line([project.implementation, project.outcome].filter(Boolean).join(" ")),
      ...line(project.technologies.join(", "), styles.detail),
    ]), 6);

    section("Research", data.research.map(experienceEntry), 6);

    return document.save();
  };
})();
