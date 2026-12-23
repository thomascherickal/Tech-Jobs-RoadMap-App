function addWrappedText(doc, text, x, y, maxWidth, lineHeight, options = {}) {
  const lines = doc.splitTextToSize(text, maxWidth);
  lines.forEach((line) => {
    if (y > options.pageBottom) {
      y = addPdfPage(doc, options);
    }
    doc.text(line, x, y);
    y += lineHeight;
  });
  return y;
}

function addPdfPage(doc, options) {
  doc.addPage();
  drawPdfBackground(doc);
  drawPdfFooter(doc, options);
  return options.top;
}

function drawPdfBackground(doc) {
  doc.setFillColor(9, 11, 16);
  doc.rect(0, 0, 210, 297, "F");
}

function drawPdfFooter(doc, options) {
  doc.setDrawColor(40, 50, 68);
  doc.line(options.left, 282, options.right, 282);
  doc.setTextColor(168, 179, 199);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.text("AI Role Roadmap Generator", options.left, 288);
}

function drawPdfHeader(doc, context, options) {
  drawPdfBackground(doc);
  doc.setFillColor(18, 23, 34);
  doc.roundedRect(options.left, 16, options.contentWidth, 53, 3, 3, "F");
  doc.setDrawColor(45, 212, 191);
  doc.setLineWidth(0.6);
  doc.line(options.left, 16, options.right, 16);

  doc.setTextColor(45, 212, 191);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text(context.matchType.toUpperCase(), options.left + 7, 27);

  doc.setTextColor(244, 247, 251);
  doc.setFontSize(20);
  doc.text(context.roadmap.title, options.left + 7, 40, { maxWidth: 128 });

  doc.setTextColor(168, 179, 199);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text(context.roadmap.summary, options.left + 7, 51, { maxWidth: 128 });

  doc.setFillColor(245, 158, 11);
  doc.roundedRect(165, 24, 23, 23, 3, 3, "F");
  doc.setTextColor(3, 17, 15);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.text(String(context.difficulty.score), 176.5, 40, { align: "center" });
  doc.setTextColor(168, 179, 199);
  doc.setFontSize(8);
  doc.text("Difficulty", 176.5, 54, { align: "center" });
  drawPdfFooter(doc, options);
}

function drawPdfMeta(doc, context, y, options) {
  const cards = [
    ["Current Role", context.input.currentRole],
    ["Target AI Role", context.input.targetRole],
    ["Experience", `${context.input.yearsOfExperience} years`],
  ];
  const width = (options.contentWidth - 8) / 3;

  cards.forEach(([label, value], index) => {
    const x = options.left + index * (width + 4);
    doc.setFillColor(18, 23, 34);
    doc.roundedRect(x, y, width, 20, 2, 2, "F");
    doc.setTextColor(168, 179, 199);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    doc.text(label, x + 4, y + 7);
    doc.setTextColor(244, 247, 251);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.text(value, x + 4, y + 15, { maxWidth: width - 8 });
  });

  return y + 30;
}
