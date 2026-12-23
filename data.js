// Demo profile and tasks. Timetable from 2026 後期, 1年_ITゲーム-後期, X5:AA66. A future server adapter should return only the signed-in student's data.
async function loadDashboard() {
  return {
    demo: true, name: '青木 そら', course: 'ゲーム学科', year: 1, level: 7,
    stats: [['プログラミング',80],['デザイン',65],['企画力',55],['協調性',90],['自己管理',70]],
    subjects: [
      {name:'ゲームプログラミング',room:'301教室',present:14,total:15},
      {name:'キャラクターデザイン',room:'402教室',present:12,total:12},
      {name:'ゲーム企画',room:'305教室',present:9,total:10}
    ],
    week: [
      [
        {"period": 1, "time": "9:10～10:40", "name": "ゼミナールⅠ", "room": "5-C"},
        {"period": 2, "time": "10:50～12:20", "name": "ゲーム制作概論", "room": "5-C"},
        {"period": 3, "time": "13:10～14:40", "name": "日本語Ⅱ／日本語Ⅳ", "room": "3-B／3-C"},
        {"period": 4, "time": "14:50～16:20", "name": "日本語Ⅱ／日本語Ⅳ", "room": "3-B／3-C"},
        {"period": 5, "time": "16:30～18:00", "name": "留学生キャリアデザイン", "room": "3-B", "track": "GP1"}
      ],
      [
        {"period": 1, "time": "9:10～10:40", "name": "ゲーム数学演習", "room": "5-C"},
        {"period": 2, "time": "10:50～12:20", "name": "データ構造とアルゴリズムⅡ", "room": "5-C"},
        {"period": 3, "time": "13:10～14:40", "name": "ゲーム制作演習Ⅰ", "room": "9-D1／9-D2"},
        {"period": 4, "time": "14:50～16:20", "name": "ゲーム制作演習Ⅰ", "room": "9-D1／9-D2"}
      ],
      [
        {"period": 1, "time": "9:10～10:40", "name": "ゲームエンジンプログラミングⅠ", "room": "5-C"},
        {"period": 2, "time": "10:50～12:20", "name": "ゲームエンジンプログラミングⅠ", "room": "5-C"},
        {"period": 3, "time": "13:10～14:40", "name": "コミュニケーション技法", "room": "5-C"},
        {"period": 4, "time": "14:50～16:20", "name": "キャリアデザイン", "room": "5-C", "track": "GP1"}
      ],
      [
        {"period": 1, "time": "9:10～10:40", "name": "2DゲームプログラミングⅡ", "room": "5-C"},
        {"period": 2, "time": "10:50～12:20", "name": "2DゲームプログラミングⅡ", "room": "5-C"},
        {"period": 3, "time": "13:10～14:40", "name": "就職特別指導", "room": "5-C", "track": "GP1"}
      ],
      [
        {"period": 1, "time": "9:10～10:40", "name": "ゲームC++", "room": "5-C"},
        {"period": 2, "time": "10:50～12:20", "name": "ゲームC++", "room": "5-C"}
      ]
    ],
    tasks: [[0,'ジャンプの実装','水曜まで'],[1,'表情を3種類描く','金曜まで'],[2,'ゲームルールの整理','提出済み']]
  };
}
