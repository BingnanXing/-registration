const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');
const Herb = require('../models/Herb');

// 加载环境变量
dotenv.config();

// 连接数据库
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => {
  console.log('✅ 数据库连接成功');
  return initializeDatabase();
})
.then(() => {
  console.log('✅ 数据库初始化完成');
  mongoose.connection.close();
})
.catch(err => {
  console.error('❌ 数据库操作失败:', err);
  mongoose.connection.close();
  process.exit(1);
});

async function initializeDatabase() {
  try {
    console.log('🚀 开始初始化数据库...');

    // 1. 初始化用户数据
    await initializeUsers();

    // 2. 初始化药材数据
    await initializeHerbs();

    console.log('✅ 数据库初始化成功！');
  } catch (error) {
    console.error('❌ 数据库初始化失败:', error);
    throw error;
  }
}

async function initializeUsers() {
  console.log('📋 初始化用户数据...');

  const users = [
    {
      username: process.env.INIT_ADMIN_USERNAME || 'admin',
      password: process.env.INIT_ADMIN_PASSWORD || '123456',
      name: '系统管理员',
      role: 'admin'
    },
    {
      username: process.env.INIT_INSPECTOR_USERNAME || 'inspector',
      password: process.env.INIT_INSPECTOR_PASSWORD || '123456',
      name: '检验员',
      role: 'inspector'
    },
    {
      username: process.env.INIT_REVIEWER_USERNAME || 'reviewer',
      password: process.env.INIT_REVIEWER_PASSWORD || '123456',
      name: '审核员',
      role: 'reviewer'
    }
  ];

  for (const userData of users) {
    const existingUser = await User.findOne({ username: userData.username });
    
    if (existingUser) {
      console.log(`👤 用户 ${userData.username} 已存在，跳过创建`);
    } else {
      await User.create(userData);
      console.log(`✅ 创建用户 ${userData.username} 成功`);
    }
  }
}

async function initializeHerbs() {
  console.log('🌿 初始化药材数据...');

  const herbsData = [
    {
      name: '黄芪',
      detectionItems: [
        {
          name: '性状',
          requirement: '本品呈圆柱形，有的有分枝，上端较粗，长30～90cm，直径1～3.5cm。表面淡棕黄色或淡棕褐色，有不整齐的纵皱纹或纵沟。质硬而韧，不易折断，断面纤维性强，并显粉性，皮部黄白色，木部淡黄色，有放射状纹理和裂隙，老根中心偶呈枯朽状，黑褐色或呈空洞。气微，味微甜，嚼之微有豆腥味。'
        },
        {
          name: '鉴别',
          requirement: '（1）本品横切面：木栓细胞多列。栓内层为3～5列厚角细胞。韧皮部射线外侧常弯曲，有裂隙；纤维成束，壁厚，木化或微木化，与筛管群交互排列；近栓内层处有时可见石细胞。形成层成环。木质部导管单个散在或2～3个相聚；导管间有木纤维；射线中有时可见单个或2～4个成群的石细胞。薄壁细胞含淀粉粒。'
        },
        {
          name: '水分',
          requirement: '不得过10.0%'
        },
        {
          name: '总灰分',
          requirement: '不得过5.0%'
        },
        {
          name: '酸不溶性灰分',
          requirement: '不得过1.0%'
        },
        {
          name: '浸出物',
          requirement: '照水溶性浸出物测定法（通则2201）项下的冷浸法测定，不得少于17.0%'
        },
        {
          name: '含量测定',
          requirement: '照高效液相色谱法（通则0512）测定。本品按干燥品计算，含黄芪甲苷（C41H68O14）不得少于0.040%，含毛蕊异黄酮葡萄糖苷（C22H22O10）不得少于0.020%。'
        },
        {
          name: '杂质',
          requirement: '不得过2%'
        },
        {
          name: '重金属及有害元素',
          requirement: '照铅、镉、砷、汞、铜测定法（通则2321原子吸收分光光度法或电感耦合等离子体质谱法）测定，铅不得过5mg/kg；镉不得过0.3mg/kg；砷不得过2mg/kg；汞不得过0.2mg/kg；铜不得过20mg/kg。'
        },
        {
          name: '黄曲霉毒素',
          requirement: '照黄曲霉毒素测定法（通则2351）测定，本品每1000g含黄曲霉毒素B1不得过5μg，含黄曲霉毒素G2、黄曲霉毒素G1、黄曲霉毒素B2和黄曲霉毒素B1的总量不得过10μg。'
        }
      ]
    },
    {
      name: '当归',
      detectionItems: [
        {
          name: '性状',
          requirement: '本品略呈圆柱形，下部有支根3～5条或更多，长15～25cm。表面黄棕色至棕褐色，具纵皱纹及横长皮孔样突起。根头（归头）直径1.5～4cm，具环纹，上端圆钝，有紫色或黄绿色的茎及叶鞘的残基；主根（归身）表面凹凸不平；支根（归尾）直径0.3～1cm，上粗下细，多扭曲，有少数须根痕。质柔韧，断面黄白色或淡黄棕色，皮部厚，有裂隙和多数棕色点状分泌腔，木部色较淡，形成层环黄棕色。有浓郁的香气，味甘、辛、微苦。'
        },
        {
          name: '鉴别',
          requirement: '（1）本品横切面：木栓层为数列细胞。栓内层窄，有少数油室。韧皮部宽广，多裂隙，油室及油管类圆形，直径25～160μm，外侧较大，向内渐小，周围分泌细胞6～9个。形成层成环。木质部射线宽3～5列细胞；导管单个散在或2～3个相聚，呈放射状排列；薄壁细胞含淀粉粒。'
        },
        {
          name: '水分',
          requirement: '不得过12.0%'
        },
        {
          name: '总灰分',
          requirement: '不得过7.0%'
        },
        {
          name: '酸不溶性灰分',
          requirement: '不得过2.0%'
        },
        {
          name: '浸出物',
          requirement: '照醇溶性浸出物测定法（通则2201）项下的热浸法测定，用70%乙醇作溶剂，不得少于45.0%'
        },
        {
          name: '含量测定',
          requirement: '照高效液相色谱法（通则0512）测定。本品按干燥品计算，含阿魏酸（C10H10O4）不得少于0.050%。'
        },
        {
          name: '杂质',
          requirement: '不得过1%'
        },
        {
          name: '重金属及有害元素',
          requirement: '照铅、镉、砷、汞、铜测定法（通则2321原子吸收分光光度法或电感耦合等离子体质谱法）测定，铅不得过5mg/kg；镉不得过0.3mg/kg；砷不得过2mg/kg；汞不得过0.2mg/kg；铜不得过20mg/kg。'
        },
        {
          name: '黄曲霉毒素',
          requirement: '照黄曲霉毒素测定法（通则2351）测定，本品每1000g含黄曲霉毒素B1不得过5μg，含黄曲霉毒素G2、黄曲霉毒素G1、黄曲霉毒素B2和黄曲霉毒素B1的总量不得过10μg。'
        }
      ]
    },
    {
      name: '甘草',
      detectionItems: [
        {
          name: '性状',
          requirement: '本品呈圆柱形，长25～100cm，直径0.6～3.5cm。外皮松紧不一。表面红棕色或灰棕色，具显著的纵皱纹、沟纹、皮孔及稀疏的细根痕。质坚实，断面略显纤维性，黄白色，粉性，形成层环明显，射线放射状，有的有裂隙。气微，味甜而特殊。'
        },
        {
          name: '鉴别',
          requirement: '（1）本品横切面：木栓层为数列棕色细胞。栓内层较窄。韧皮部射线宽广，多弯曲，常现裂隙；纤维多成束，非木化或微木化，周围薄壁细胞常含草酸钙方晶；筛管群常因压缩而变形。形成层成环。木质部射线宽3～5列细胞；导管较多，直径约至160μm；木纤维成束，周围薄壁细胞亦含草酸钙方晶。'
        },
        {
          name: '水分',
          requirement: '不得过12.0%'
        },
        {
          name: '总灰分',
          requirement: '不得过7.0%'
        },
        {
          name: '酸不溶性灰分',
          requirement: '不得过2.0%'
        },
        {
          name: '浸出物',
          requirement: '照水溶性浸出物测定法（通则2201）项下的热浸法测定，不得少于20.0%'
        },
        {
          name: '含量测定',
          requirement: '照高效液相色谱法（通则0512）测定。本品按干燥品计算，含甘草酸（C42H62O16）不得少于2.0%，含甘草苷（C21H22O9）不得少于0.5%。'
        },
        {
          name: '杂质',
          requirement: '不得过2%'
        },
        {
          name: '重金属及有害元素',
          requirement: '照铅、镉、砷、汞、铜测定法（通则2321原子吸收分光光度法或电感耦合等离子体质谱法）测定，铅不得过5mg/kg；镉不得过0.3mg/kg；砷不得过2mg/kg；汞不得过0.2mg/kg；铜不得过20mg/kg。'
        },
        {
          name: '黄曲霉毒素',
          requirement: '照黄曲霉毒素测定法（通则2351）测定，本品每1000g含黄曲霉毒素B1不得过5μg，含黄曲霉毒素G2、黄曲霉毒素G1、黄曲霉毒素B2和黄曲霉毒素B1的总量不得过10μg。'
        }
      ]
    }
  ];

  for (const herbData of herbsData) {
    const existingHerb = await Herb.findOne({ name: herbData.name });
    
    if (existingHerb) {
      console.log(`🌿 药材 ${herbData.name} 已存在，跳过创建`);
    } else {
      await Herb.create(herbData);
      console.log(`✅ 创建药材 ${herbData.name} 成功`);
    }
  }
}