/**
 * AULA 1 · 第一册原书栏目与活动结构
 * ---------------------------------------------------------------------------
 * 依据《Aula 1 Nueva Edición》学生用书（第 8–117 页）与教师用书整理：
 * - 每个正式单元固定为五个栏目：Empezar → Comprender → Explorar y reflexionar
 *   → Practicar y comunicar → Viajar；
 * - 栏目内的活动编号与原书一致，连续编号为 1–12 / 13 / 10 / 11 等；
 * - 带耳机标记的活动标注对应的音频条数（Pista）；音频文件位于 assets/audio/aula-1。
 * - “Más ejercicios”属于本册附录，单独记录在本单元末尾的 extraAudio 中，不并入正式栏目。
 */

const MODULE_META = {
  empezar: {
    title: 'Empezar',
    zh: '热身与导入',
    desc: '观察图片、辨析词语，带着任务进入本单元。',
  },
  comprender: {
    title: 'Comprender',
    zh: '理解与输入',
    desc: '通过真实文本、图片与视听材料提取信息，理解本单元主题。',
  },
  explorar: {
    title: 'Explorar y reflexionar',
    zh: '观察与反思',
    desc: '在语料中观察语言规律，完成语音、语法与词汇练习，并查阅参考页。',
  },
  practicar: {
    title: 'Practicar y comunicar',
    zh: '练习与交流',
    desc: '用本单元学到的资源完成口语、书面与互动任务。',
  },
  viajar: {
    title: 'Viajar',
    zh: '文化远行',
    desc: '通过文化文本与单元视频了解西语世界，并在“En construcción”中回顾本课。',
  },
};

const AFTER_VIAJAR = [
  { title: 'Vídeo', zh: '单元视频' },
  { title: 'En construcción', zh: '单元回顾与自我评价' },
];

const t = (track, label) => ({ track, label });
const range = (from, to, label) =>
  Array.from({ length: to - from + 1 }, (_, index) => t(from + index, label));
const activity = (number, title, zh, audio = []) => ({ number, title, zh, audio });

const section = (id, pages, activities, options = {}) => ({
  id,
  ...MODULE_META[id],
  pages,
  activities,
  after: id === 'viajar' && options.withAfter !== false ? AFTER_VIAJAR : [],
});

export const AULA1_DETAILS = {
  0: {
    sections: [
      {
        id: 'en-el-aula',
        title: 'En el aula',
        zh: '走进课堂',
        desc: '从问候、自我介绍和课堂提问开始，熟悉最初的学习用语。',
        pages: '8–9',
        activities: [
          activity(1, 'Me llamo Anderson. ¿Y tú?', '我叫安德森，你呢？'),
          activity(2, 'Sonidos', '听辨声音', [t(1, '2A'), t(2, '2B')]),
          activity(3, 'Hola, ¿qué tal?', '你好，最近怎么样？', [t(3, '3')]),
        ],
        after: [],
      },
    ],
    extraAudio: [],
  },

  1: {
    sections: [
      section('empezar', '10–11', [
        activity(1, 'Palabras en español', '西班牙语里的常见词'),
      ]),
      section('comprender', '12–13', [
        activity(2, 'Estudiantes de español', '西班牙语学生'),
      ]),
      section('explorar', '14–17', [
        activity(3, '¿Cómo se dice?', '怎么说？', [t(4, '3A')]),
        activity(4, 'Las cosas de la clase', '教室里的物品'),
        activity(5, 'Letras y sonidos', '字母与发音', [t(5, '5A'), t(6, '5B')]),
        activity(6, 'Aficiones', '兴趣爱好'),
        activity(7, 'En la recepción', '在前台', range(7, 9, '7')),
        activity(8, 'Somos famosos', '我们是名人'),
      ]),
      section('practicar', '18–19', [
        activity(9, 'Mis palabras', '我的词语'),
        activity(10, 'La fiesta', '派对', [t(10, '10')]),
        activity(11, 'Los compañeros de la clase', '班里的同学'),
      ]),
      section('viajar', '20–21', [
        activity(12, 'Los nombres en español', '西班牙语中的名字'),
      ]),
    ],
    extraAudio: [
      { exercise: '9', tracks: [66] },
      { exercise: '14', tracks: [67] },
    ],
  },

  2: {
    sections: [
      section('empezar', '22–23', [
        activity(1, 'Imágenes', '看图识主题'),
      ]),
      section('comprender', '24–25', [
        activity(2, 'Este fin de semana', '这个周末'),
        activity(3, '¿Por qué estudian español?', '他们为什么学西班牙语？', [t(11, '3B')]),
        activity(4, '¿Qué actividades quieres hacer?', '你想参加哪些活动？'),
      ]),
      section('explorar', '26–29', [
        activity(5, '¿Hablas inglés?', '你会说英语吗？'),
        activity(6, 'Quiero, quieres, quiere', 'quiero、quieres、quiere'),
        activity(7, 'Yo bailo salsa, ¿y tú?', '我跳萨尔萨，你呢？'),
        activity(8, 'La playa, las playas', '海滩的单数与复数'),
      ]),
      section('practicar', '30–31', [
        activity(9, '¿Qué idiomas hablas?', '你会说哪些语言？', [t(12, '9A')]),
        activity(10, 'Lugares interesantes', '有趣的地方'),
        activity(11, '¿Qué quieres hacer en este curso?', '这门课你想做什么？'),
      ]),
      section('viajar', '32–33', [
        activity(12, 'El español en el mundo', '世界上的西班牙语'),
      ]),
    ],
    extraAudio: [{ exercise: '16', tracks: [68] }],
  },

  3: {
    sections: [
      section('empezar', '34–35', [
        activity(1, 'Ciudades que se llaman Santiago', '都叫圣地亚哥的城市'),
      ]),
      section('comprender', '36–37', [
        activity(2, 'Por la Panamericana', '沿泛美公路旅行'),
        activity(3, 'Juega y gana', '游戏闯关'),
      ]),
      section('explorar', '38–41', [
        activity(4, 'El blog de Lola', '洛拉的博客'),
        activity(5, '¿Cómo es el clima en tu país?', '你国家的气候怎么样？'),
        activity(6, '¿Qué o cuál?', 'qué 与 cuál'),
        activity(7, 'Mundo latino en superlativo', '用最高级看西语世界', [t(13, '7B')]),
      ]),
      section('practicar', '42–43', [
        activity(8, '¿Osos en España?', '西班牙有熊吗？'),
        activity(9, '¿Argentina tiene más de 75 millones de habitantes?', '阿根廷有超过 7500 万人口吗？', range(14, 21, '9B')),
        activity(10, 'Un país interesante', '一个有趣的国家'),
        activity(11, '¿Cuál es el plato típico?', '哪道菜是特色菜？'),
        activity(12, 'Un concurso sobre países', '国家知识竞赛'),
      ]),
      section('viajar', '44–45', [
        activity(13, '¿Te sorprende?', '这让你惊讶吗？'),
      ]),
    ],
    extraAudio: [
      { exercise: '15', tracks: [69] },
      { exercise: '16', tracks: [70] },
    ],
  },

  4: {
    sections: [
      section('empezar', '46–47', [
        activity(1, 'De compras en Málaga', '在马拉加购物'),
      ]),
      section('comprender', '48–49', [
        activity(2, 'Camisetas', 'T 恤', range(22, 25, '2A')),
        activity(3, 'Yo nunca llevo secador de pelo', '我从不用吹风机'),
      ]),
      section('explorar', '50–53', [
        activity(4, '¿Esta o esta?', '这一件还是那一件？'),
        activity(5, 'La azul es muy pequeña', '蓝色的那件太小了'),
        activity(6, '¡Bingo!', '宾果！', [t(26, '6B')]),
        activity(7, '¿Qué tengo que llevar?', '我得带什么？'),
        activity(8, 'Lleva una chaqueta marrón', '他穿着一件棕色外套'),
        activity(9, 'En la tienda', '在商店里', [t(27, '9C')]),
      ]),
      section('practicar', '54–55', [
        activity(10, '¿Qué falda prefieres?', '你更喜欢哪条裙子？'),
        activity(11, 'Una semana fuera', '出门一周'),
        activity(12, 'El mercadillo de la clase', '班级集市'),
      ]),
      section('viajar', '56–57', [
        activity(13, 'Los gigantes de la moda española', '西班牙时尚巨头'),
      ]),
    ],
    extraAudio: [
      { exercise: '1', tracks: [71, 72, 73, 74] },
      { exercise: '2', tracks: [75] },
      { exercise: '22', tracks: [76] },
    ],
  },

  5: {
    sections: [
      section('empezar', '58–59', [
        activity(1, 'Las fotos de Marcelo', '马塞洛的照片'),
      ]),
      section('comprender', '60–61', [
        activity(2, '¿Quién es?', '这是谁？'),
        activity(3, 'Contactos', '交友信息', range(28, 30, '3B')),
      ]),
      section('explorar', '62–65', [
        activity(4, 'Tiempo libre', '空闲时间'),
        activity(5, 'Mis gustos musicales', '我的音乐口味'),
        activity(6, '¿A ti también?', '你也一样吗？', [t(31, '6B')]),
        activity(7, 'La familia de Paco y Lucía', '帕科和露西亚的家人'),
      ]),
      section('practicar', '66–67', [
        activity(8, '¿Tienes hermanos?', '你有兄弟姐妹吗？'),
        activity(9, 'Soy una persona bastante tímida', '我是个挺害羞的人'),
        activity(10, 'Es un hombre de unos 30 años', '他是一位三十岁左右的男子', [t(32, '10A'), t(33, '10B')]),
        activity(11, 'Yo quiero conocer al hermano de Flavia', '我想认识弗拉维亚的哥哥'),
      ]),
      section('viajar', '68–69', [
        activity(12, 'De festival en festival', '一场接一场的音乐节'),
      ]),
    ],
    extraAudio: [
      { exercise: '3', tracks: [77] },
      { exercise: '12', tracks: [78] },
      { exercise: '13', tracks: [79] },
    ],
  },

  6: {
    sections: [
      section('empezar', '70–71', [
        activity(1, 'El martes por la tarde', '周二下午'),
      ]),
      section('comprender', '72–73', [
        activity(2, '¿Cuidas tu imagen?', '你在意自己的形象吗？'),
        activity(3, 'Mafalda', '玛法达'),
      ]),
      section('explorar', '74–77', [
        activity(4, '¿Qué hora es?', '现在几点？', range(34, 39, '4C')),
        activity(5, 'Un día normal', '普通的一天', [t(40, '5B')]),
        activity(6, 'Todos los días', '每天'),
        activity(7, 'Siempre hago la cama después de desayunar', '我总是在早餐后整理床铺'),
        activity(8, 'El día de Reyes', '三王节'),
      ]),
      section('practicar', '78–79', [
        activity(9, 'Es una persona muy sana', '他是个生活很健康的人', range(41, 42, '9B')),
        activity(10, 'Primero, después, luego', '首先、然后、接着'),
        activity(11, 'Premios', '颁奖'),
      ]),
      section('viajar', '80–81', [
        activity(12, 'Estadísticas', '统计数据'),
      ]),
    ],
    extraAudio: [
      { exercise: '6', tracks: [80] },
      { exercise: '8', tracks: [81] },
      { exercise: '21', tracks: [82] },
    ],
  },

  7: {
    sections: [
      section('empezar', '82–83', [
        activity(1, 'Una comida en casa', '在家吃一顿饭'),
      ]),
      section('comprender', '84–85', [
        activity(2, 'Bocadillos', '西班牙三明治'),
        activity(3, 'De primero, ¿qué desean?', '头盘想要什么？', [t(43, '3A')]),
      ]),
      section('explorar', '86–89', [
        activity(4, 'La cuenta, por favor', '请结账', range(44, 45, '4A')),
        activity(5, 'En Extremadura se elabora un jamón ibérico riquísimo', '埃斯特雷马杜拉出产美味的伊比利亚火腿'),
        activity(6, '¿Cómo tomas el té?', '你怎么喝茶？', [t(46, '6A')]),
      ]),
      section('practicar', '90–91', [
        activity(7, 'Consejos para una dieta sana', '健康饮食建议'),
        activity(8, 'Cocina española', '西班牙菜', [...range(47, 50, '8B'), ...range(51, 54, '8C')]),
        activity(9, 'El menú de hoy', '今日菜单'),
      ]),
      section('viajar', '92–93', [
        activity(10, 'Comida en la calle', '街头美食'),
      ]),
    ],
    extraAudio: [
      { exercise: '10', tracks: [83] },
      { exercise: '14', tracks: [84] },
    ],
  },

  8: {
    sections: [
      section('empezar', '94–95', [
        activity(1, 'Cimavilla', '西马维拉街区'),
      ]),
      section('comprender', '96–97', [
        activity(2, 'El barrio de San Andrés', '圣安德烈斯街区'),
        activity(3, 'Ciudades preferidas', '最喜爱的城市', [t(55, '3B')]),
      ]),
      section('explorar', '98–101', [
        activity(4, 'Mi barrio en España', '我在西班牙的街区'),
        activity(5, 'Perdone, ¿sabe si hay…?', '请问，您知道有没有……？', range(56, 59, '5B')),
        activity(6, '¿Dónde está la parada de metro?', '地铁站在哪里？'),
      ]),
      section('practicar', '102–103', [
        activity(7, 'Madrid', '马德里', [t(60, '7B')]),
        activity(8, 'Mis lugares preferidos', '我最喜欢的地方'),
        activity(9, 'Un barrio ideal', '理想街区'),
      ]),
      section('viajar', '104–105', [
        activity(10, 'Una buena ciudad para vivir', '宜居城市'),
      ]),
    ],
    extraAudio: [
      { exercise: '9', tracks: [85] },
      { exercise: '13', tracks: [86] },
    ],
  },

  9: {
    sections: [
      section('empezar', '106–107', [
        activity(1, 'El estudio de Laura', '劳拉的公寓'),
      ]),
      section('comprender', '108–109', [
        activity(2, 'Cualidades y defectos', '优点与缺点'),
        activity(3, 'Dos novios para Raquel', '拉奎尔的两个约会对象', [t(61, '3B')]),
      ]),
      section('explorar', '110–113', [
        activity(4, '¿Eres una persona romántica?', '你是个浪漫的人吗？'),
        activity(5, 'Lo más', '最……的事'),
        activity(6, '¿No sabes o no puedes?', '是不会，还是不能？'),
        activity(7, 'El compañero de piso ideal', '理想室友'),
      ]),
      section('practicar', '114–115', [
        activity(8, 'Busca a alguien que…', '找一个……的人'),
        activity(9, 'Experiencias laborales', '工作经历', range(62, 65, '9A')),
        activity(10, 'Cambio de vida', '生活转折'),
      ]),
      section('viajar', '116–117', [
        activity(11, 'Una nueva vida', '新生活'),
      ]),
    ],
    extraAudio: [
      { exercise: '11', tracks: [87] },
      { exercise: '12', tracks: [88] },
      { exercise: '15', tracks: [89] },
    ],
  },
};

export function getAula1Detail(unitNumber) {
  return AULA1_DETAILS[unitNumber] ?? null;
}

export function countSectionActivities(detail) {
  return detail.sections.reduce((total, item) => total + item.activities.length, 0);
}

export function countAudioTracks(detail) {
  const core = detail.sections.reduce(
    (total, item) => total + item.activities.reduce((sum, act) => sum + act.audio.length, 0),
    0,
  );
  const extra = detail.extraAudio.reduce((total, group) => total + group.tracks.length, 0);
  return { core, extra, total: core + extra };
}
