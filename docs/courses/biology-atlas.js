'use strict';
(() => {
  const course = window.courses.find((c) => c.id === 'bio7a');
  const stations = ['认识细胞', '组成层次', '植物世界', '动物王国', '微生物', '多样性'];
  course.chapters.forEach((chapter, i) => {
    chapter.station = stations[i];
    for (const lesson of chapter.lessons) {
      const plate = window.BioPlates[lesson.id];
      if (!plate) continue;
      lesson.plate = plate;
      lesson.atlasParts = Object.fromEntries(
        plate.parts.flatMap((part) => part.points.map((point) => [point, part.id])),
      );
    }
  });
})();
