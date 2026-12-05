/* Đa ngôn ngữ. Thiếu chuỗi nào sẽ tự dùng tiếng Anh. Thêm ngôn ngữ: thêm 1 dòng vào BASE và X. */
const I18N = (() => {
  const BASE = { // [tên, điểm, kỷ lục, ván mới, hết nước đi, chơi lại, hướng dẫn]
vi:['Tiếng Việt','Điểm','Kỷ lục','Ván mới','Hết nước đi','Chơi lại','Kéo khối vào bảng. Lấp đầy hàng hoặc cột để xóa.'],
en:['English','Score','Best','New game','No moves left','Play again','Drag blocks onto the board. Fill a row or column to clear it.'],
zh:['中文','分数','最高','新游戏','无路可走','再玩一次','把方块拖到棋盘上，填满一行或一列即可消除。'],
ja:['日本語','スコア','ハイスコア','新規ゲーム','置ける場所がありません','もう一度','ブロックをボードにドラッグ。行か列を埋めると消えます。'],
ko:['한국어','점수','최고','새 게임','더 놓을 곳이 없어요','다시 하기','블록을 보드로 끌어다 놓으세요. 가로나 세로 줄을 채우면 사라져요.'],
es:['Español','Puntos','Récord','Nueva partida','Sin movimientos','Jugar de nuevo','Arrastra los bloques al tablero. Completa una fila o columna para eliminarla.'],
fr:['Français','Score','Record','Nouvelle partie','Plus de coups','Rejouer','Glissez les blocs sur la grille. Remplissez une ligne ou une colonne pour l’effacer.'],
de:['Deutsch','Punkte','Rekord','Neues Spiel','Keine Züge mehr','Nochmal','Zieh Blöcke aufs Brett. Fülle eine Reihe oder Spalte, um sie zu löschen.'],
pt:['Português','Pontos','Recorde','Novo jogo','Sem jogadas','Jogar de novo','Arraste os blocos para o tabuleiro. Complete uma linha ou coluna para eliminá-la.'],
ru:['Русский','Очки','Рекорд','Новая игра','Ходов нет','Играть снова','Перетащите блоки на поле. Заполните строку или столбец, чтобы убрать их.'],
id:['Indonesia','Skor','Terbaik','Game baru','Tak ada langkah','Main lagi','Seret blok ke papan. Isi satu baris atau kolom untuk menghapusnya.'],
th:['ไทย','คะแนน','สูงสุด','เกมใหม่','ไม่มีที่วางแล้ว','เล่นอีกครั้ง','ลากบล็อกลงบนกระดาน เติมแถวหรือคอลัมน์ให้เต็มเพื่อล้าง'],
hi:['हिन्दी','स्कोर','सर्वश्रेष्ठ','नया गेम','कोई चाल नहीं','फिर खेलें','ब्लॉक को बोर्ड पर खींचें। पूरी पंक्ति या स्तंभ भरने पर वह हट जाएगा।'],
ar:['العربية','النقاط','الأفضل','لعبة جديدة','لا حركات متبقية','العب مجددًا','اسحب القطع إلى اللوحة. املأ صفًا أو عمودًا لمسحه.'],
tr:['Türkçe','Puan','En iyi','Yeni oyun','Hamle kalmadı','Tekrar oyna','Blokları tahtaya sürükle. Bir satırı veya sütunu doldurarak temizle.']};
  const BK = ['name','score','best','new','over','again','tip'];
  const XK = ['classic','time','hard','zen','settings','music','sfx','fx','off','about','back','timeup','language'];
  const X = {
vi:['Cổ điển','Tính giờ','Thử thách','Thư giãn','Cài đặt','Nhạc nền','Hiệu ứng âm thanh','Hiệu ứng hình ảnh','Tắt','Giới thiệu','Quay lại','Hết giờ','Ngôn ngữ'],
en:['Classic','Time Attack','Hard','Zen','Settings','Music','Sound effects','Visual effects','Off','About','Back','Time’s up','Language'],
zh:['经典','限时','困难','休闲','设置','背景音乐','音效','视觉特效','关闭','关于','返回','时间到','语言'],
ja:['クラシック','タイムアタック','ハード','ゼン','設定','BGM','効果音','視覚効果','オフ','概要','戻る','時間切れ','言語'],
ko:['클래식','타임어택','하드','젠','설정','배경음악','효과음','시각 효과','끄기','정보','뒤로','시간 종료','언어'],
es:['Clásico','Contrarreloj','Difícil','Zen','Ajustes','Música','Efectos de sonido','Efectos visuales','Apagado','Acerca de','Atrás','Se acabó el tiempo','Idioma'],
fr:['Classique','Contre-la-montre','Difficile','Zen','Réglages','Musique','Effets sonores','Effets visuels','Désactivé','À propos','Retour','Temps écoulé','Langue'],
de:['Klassisch','Zeitangriff','Schwer','Zen','Einstellungen','Musik','Soundeffekte','Visuelle Effekte','Aus','Info','Zurück','Zeit abgelaufen','Sprache'],
pt:['Clássico','Contra o tempo','Difícil','Zen','Configurações','Música','Efeitos sonoros','Efeitos visuais','Desligado','Sobre','Voltar','Tempo esgotado','Idioma'],
ru:['Классика','На время','Сложно','Дзен','Настройки','Музыка','Звуковые эффекты','Визуальные эффекты','Выкл.','О игре','Назад','Время вышло','Язык'],
id:['Klasik','Adu Waktu','Sulit','Zen','Pengaturan','Musik','Efek suara','Efek visual','Mati','Tentang','Kembali','Waktu habis','Bahasa'],
tr:['Klasik','Zamana Karşı','Zor','Zen','Ayarlar','Müzik','Ses efektleri','Görsel efektler','Kapalı','Hakkında','Geri','Süre doldu','Dil'],
th:['คลาสสิก','จับเวลา','ยาก','ผ่อนคลาย','ตั้งค่า','เพลง','เสียงเอฟเฟกต์','เอฟเฟกต์ภาพ','ปิด','เกี่ยวกับ','ย้อนกลับ','หมดเวลา','ภาษา'],
hi:['क्लासिक','टाइम अटैक','कठिन','ज़ेन','सेटिंग्स','संगीत','ध्वनि प्रभाव','दृश्य प्रभाव','बंद','परिचय','वापस','समय समाप्त','भाषा'],
ar:['كلاسيكي','ضد الوقت','صعب','هادئ','الإعدادات','الموسيقى','المؤثرات الصوتية','المؤثرات البصرية','إيقاف','حول','رجوع','انتهى الوقت','اللغة']};
  /* Nội dung trang Giới thiệu / Bản quyền (vi + en, ngôn ngữ khác dùng en) */
  const DOC = {
vi:{copy:'Bản quyền', copyT:'© {year} {author}. Mã nguồn phát hành theo giấy phép {license}: được dùng, sửa và phân phối miễn phí nhưng phải giữ nguyên thông báo bản quyền.',
    audio:'Âm thanh & nhạc', audioT:'Toàn bộ nhạc nền và hiệu ứng được game tự tổng hợp bằng Web Audio, không dùng bản ghi của bên thứ ba nên không dính bản quyền nhạc.',
    third:'Tài nguyên bên thứ ba', legal:'Lưu ý', legalT:'Game là sản phẩm độc lập, không liên kết hay được tài trợ bởi bất kỳ trò chơi xếp hình nào khác. Mọi tên gọi và nhãn hiệu thuộc về chủ sở hữu tương ứng. Nếu bạn đăng nhập, game lưu email, tên hiển thị, kỷ lục và cài đặt của bạn trên Supabase để đồng bộ giữa các máy.',
    sites:'Website chính chủ'},
en:{copy:'Copyright', copyT:'© {year} {author}. Source code released under the {license} license: free to use, modify and distribute as long as the copyright notice is kept.',
    audio:'Sound & music', audioT:'All music and sound effects are synthesized in the browser with Web Audio. No third-party recordings are used, so there are no music licensing issues.',
    third:'Third-party resources', legal:'Notice', legalT:'This is an independent game, not affiliated with or endorsed by any other puzzle game. All names and trademarks belong to their respective owners. If you log in, the game stores your email, display name, records and settings on Supabase to sync between devices.',
    sites:'Official websites'}};
  let lang = 'en', onChange = () => {};
  const T = k => {
    const bi = BK.indexOf(k); if (bi > -1) return (BASE[lang] || BASE.en)[bi];
    const xi = XK.indexOf(k); return xi > -1 ? (X[lang] || X.en)[xi] : k;
  };
  const D = k => (DOC[lang] || DOC.en)[k];
  function apply(){
    document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.querySelectorAll('[data-i18n]').forEach(e => e.textContent = T(e.dataset.i18n));
  }
  function set(c){ if(!BASE[c]) c = 'en'; lang = c; Settings.set('lang', c); apply(); onChange(); }
  function init(){
    const nav = (navigator.language || 'en').slice(0, 2);
    lang = Settings.get('lang') || (BASE[nav] ? nav : 'en'); apply();
  }
  return { T, D, set, init, apply, codes:Object.keys(BASE), name:c=>BASE[c][0], get lang(){return lang}, set onChange(f){onChange=f} };
})();
