function drawPdfMonth(doc, month, y, options) {
  const estimatedHeight = 34 + month.tasks.length * 6 + (month.upskilling_instructions || []).length * 9;
  if (y + estimatedHeight > options.pageBottom) {
    y = addPdfPage(doc, options);
  }

  doc.setFillColor(18, 23, 34);
  doc.roundedRect(options.left, y, options.contentWidth, 13, 2, 2, "F");
  doc.setTextColor(45, 212, 191);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text(`MONTH ${month.month}`, options.left + 5, y + 8.5);
  doc.setTextColor(244, 247, 251);
  doc.setFontSize(11);
  doc.text(month.focus, options.left + 32, y + 8.5, { maxWidth: 140 });
  y += 20;

  doc.setTextColor(244, 247, 251);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text("Practice Tasks", options.left, y);
  y += 6;

  doc.setFont("helvetica", "normal");
  doc.setTextColor(168, 179, 199);
  doc.setFontSize(8.5);
  month.tasks.forEach((task) => {
    y = addWrappedText(doc, `- ${task}`, options.left + 2, y, options.contentWidth - 4, 5, options);
  });

  y += 3;
  doc.setTextColor(244, 247, 251);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text("Upskilling Instructions", options.left, y);
  y += 6;

  doc.setFont("helvetica", "normal");
  doc.setTextColor(202, 211, 225);
  doc.setFontSize(8.4);
  (month.upskilling_instructions || []).forEach((instruction, index) => {
    y = addWrappedText(doc, `${index + 1}. ${instruction}`, options.left + 2, y, options.contentWidth - 4, 4.8, options);
    y += 1;
  });

  y += 3;
  doc.setTextColor(244, 247, 251);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text("Live References", options.left, y);
  y += 6;

  doc.setFont("helvetica", "normal");
  doc.setTextColor(45, 212, 191);
  doc.setFontSize(8);
  month.references.forEach((reference) => {
    if (y > options.pageBottom) {
      y = addPdfPage(doc, options);
    }
    doc.textWithLink(`- ${reference.title}`, options.left + 2, y, { url: reference.url });
    doc.setTextColor(168, 179, 199);
    y = addWrappedText(doc, reference.url, options.left + 7, y + 4, options.contentWidth - 9, 4, options);
    doc.setTextColor(45, 212, 191);
    y += 1;
  });

  y += 8;
  return y;
}
