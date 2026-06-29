import { randomUUID } from "crypto";

import { DraftReviewStatus, StoryBibleKind } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { slugifyText } from "@/lib/utils";

function createProjectKey(title: string) {
  return `${slugifyText(title) || "novel"}-${Math.random().toString(36).slice(2, 8)}`;
}

export async function createDemoProject() {
  const title = "夜班谎言鉴定师";
  const projectKey = createProjectKey(title);

  const project = await prisma.novelProject.create({
    data: {
      projectKey,
      title,
      genre: "都市异能 / 轻悬疑 / 爽文",
      audience: "番茄大众向，偏男频快节奏",
      targetPlatform: "番茄",
      styleNotes:
        "前三章必须有强爆点，叙述口语化，信息释放干脆，主角遇事先反击再解释。",
      forbiddenRules:
        "不要学院流，不要修仙体系，不要过长背景说明，不要把能力写成万能挂。",
      targetWords: 600000,
      logline:
        "一个总在夜里接手烂摊子的底层调解员，突然能听出每个人话里的谎音，并靠这能力一步步掀翻整座城市的灰色交易。",
      summary:
        "主角林砚原本只是负责处理夜间纠纷的外包调解员，意外获得“谎音识别”能力。每当有人说谎，他都会听见一句和原话不一致的细微回声。靠着这个能力，他从一场普通民事纠纷里摸到一条器官贩卖与假慈善勾连的地下链条，卷进媒体、警方、资本和地头蛇多方角力。",
      currentStage: "演示项目初始化中",
    },
  });

  const candidate = await prisma.topicCandidate.create({
    data: {
      batchKey: `demo-${randomUUID()}`,
      seedText: "都市逆袭 + 谎言识别能力 + 夜班职业 + 前三章强爆点",
      title,
      genre: "都市异能 / 轻悬疑 / 爽文",
      hook: "主角能听见每一句谎话背后的“真声”，并拿它在夜色里追凶翻盘。",
      protagonist: "林砚，夜班调解员，底层打工人，擅长察言观色",
      conflict:
        "能力让他第一次看见真相，也让他立刻成为多方势力必须封口的人。",
      riskNote: "注意别把能力写成万能读心，保留误判和反噬成本。",
      score: 91,
      projectId: project.id,
      adoptedAt: new Date(),
    },
  });

  const [, , chapter1, chapter2, chapter3] = await prisma.$transaction([
    prisma.storyBibleItem.createMany({
      data: [
        {
          projectId: project.id,
          kind: StoryBibleKind.WORLD,
          title: "能力规则",
          content:
            "林砚只有在近距离对话时才会听见“谎音”，每次使用都会出现短暂耳鸣。对方说得越笃定，谎音越清晰；对方自己也相信的谎言，则更难分辨。",
          orderIndex: 1,
        },
        {
          projectId: project.id,
          kind: StoryBibleKind.TABOO,
          title: "写作禁区",
          content:
            "不要大段讲能力原理；不要让主角靠能力一秒破案；不要在前三章离开夜班职业现场。",
          orderIndex: 2,
        },
        {
          projectId: project.id,
          kind: StoryBibleKind.STYLE_SAMPLE,
          title: "风格目标",
          content:
            "场景开门见山，冲突先行。每章必须有一个信息反转和一个情绪钩子，语言尽量短句。",
          orderIndex: 3,
        },
      ],
    }),
    prisma.characterCard.createMany({
      data: [
        {
          projectId: project.id,
          name: "林砚",
          role: "主角",
          profile: "三十岁，夜班调解员，穷但精，习惯在混乱里观察人的表情和语气。",
          goal: "赚到钱并翻身，查清能力出现的原因。",
          conflict: "能力让他更接近真相，也让他更难保持普通人的生活。",
          notes: "主观能动性强，嘴硬，行动先于情绪表态。",
        },
        {
          projectId: project.id,
          name: "苏晚",
          role: "搭档 / 记者",
          profile: "本地自媒体调查记者，闻到线索就不撒手。",
          goal: "找到能改变自己职业命运的大案。",
          conflict: "她相信事实，但不相信任何轻易得来的答案。",
          notes: "和主角互相利用又逐渐建立信任。",
        },
        {
          projectId: project.id,
          name: "马诚",
          role: "反派前台",
          profile: "民间慈善机构负责人，表面热心，实际负责洗白资金流向。",
          goal: "保住慈善外衣和背后的大客户。",
          conflict: "最怕线索从最不起眼的夜班现场漏出来。",
          notes: "说话温和，但控制欲极强。",
        },
      ],
    }),
    prisma.chapterPlan.create({
      data: {
        projectId: project.id,
        chapterNumber: 1,
        title: "凌晨两点的求助人",
        arcTitle: "夜班的裂口",
        goal: "让主角在一次普通调解中第一次明确发现能力，并决定追下去。",
        conflict: "求助女子口头说找弟弟，谎音却不断指向“尸体”和“交易”。",
        requiredBeats:
          "夜班接单；主角第一次听见谎音；女子表现异常；医院线索露头；结尾拿到一张被撕掉一半的转运单。",
        hook: "主角意识到自己这次不是撞上纠纷，而是撞上了命案入口。",
        targetWords: 2600,
      },
    }),
    prisma.chapterPlan.create({
      data: {
        projectId: project.id,
        chapterNumber: 2,
        title: "没有登记的病床",
        arcTitle: "夜班的裂口",
        goal: "沿着转运单找到医院暗线，并让苏晚正式入局。",
        conflict: "医院前台、保安和医生都口径一致，却都在关键处说了谎。",
        requiredBeats:
          "主角夜访医院；苏晚跟踪而来；空病房反转；第一次被人盯上；主角意识到能力正在失控。",
        hook: "苏晚看到一份删改过的病历，名字正是第一章的求助女子。",
        targetWords: 2800,
      },
    }),
    prisma.chapterPlan.create({
      data: {
        projectId: project.id,
        chapterNumber: 3,
        title: "被处理过的监控",
        arcTitle: "第一条暗线",
        goal: "让主角确认对方已经开始反制，并拿到第一份实证。",
        conflict: "监控记录被替换，主角的能力第一次出现误判风险。",
        requiredBeats:
          "回看监控；误判一次；苏晚救场；逼问保安；锁定马诚名下的车队。",
        hook: "真正的幕后人第一次通过电话直接点主角名字。",
        targetWords: 2800,
      },
    }),
  ]);

  const draftV1 = await prisma.chapterDraft.create({
    data: {
      projectId: project.id,
      chapterPlanId: chapter1.id,
      version: 1,
      title: "凌晨两点，女人说她只是来找人",
      summary:
        "林砚在夜班调解点接到一名神色慌张的女人，对方说自己在找失联的弟弟，但他第一次听见对方话里的谎音，顺着不对劲的医院线索追了下去。",
      body:
        "凌晨两点十三分，值班室里只剩电热水壶在咕噜咕噜地冒泡。林砚刚把上一单醉汉砸车的记录敲完，门就被人猛地推开了。一个女人裹着灰色针织外套站在门口，呼吸急得像刚跑完楼梯，嘴里第一句却很稳，说她只是来找弟弟。\n\n林砚抬头那一瞬间，耳边像有人贴着他低低重复了一遍。不是“找弟弟”，而是“别让他们发现尸体”。那声音并不属于眼前这个女人，更像一句从水底浮上来的回声，湿冷，发虚，却又清晰得吓人。\n\n他握着笔的手顿了一下，以为自己熬夜熬出了幻听。可女人把身份证推过来，指尖抖得厉害，嘴上还在一遍遍说弟弟只是失踪了，没事的，肯定没事。那种回声又来了，这次更近，几乎贴着他的耳膜蹭过去。她在撒谎，而且撒得并不完整。\n\n林砚没有拆穿，只把调解单往前推了推，顺着她的话往下问。女人报了一个医院名，说弟弟昨晚在那边做护工，后来电话关机，人不见了。可当她提到医院时，谎音突然乱成一团，像有好几个人一起在他耳边说话，有人在笑，有人在骂，有人在问那辆转运车几点走。\n\n这不是普通家务事。林砚脑子里只剩这个判断。他故意起身倒水，借着转身的空当观察女人。她的鞋上沾着泥，外套袖口却有一小块干掉的血迹，被她反复用拇指去蹭。她不是来求助的，她更像是逃出来的。\n\n“你弟弟最后一次联系你，说了什么？”林砚把纸杯推到她面前。\n\n女人盯着热气，沉默了好几秒，才挤出一句，他说今晚会很忙，让我别等他。谎音这一次几乎让林砚耳鸣。真正的回声是，‘姐，别来医院。’\n\n门外忽然传来一阵拖拽物体的摩擦声，像担架轮胎刮过地面。女人猛地回头，整个人瞬间绷紧。林砚顺着她的视线看过去，只看到走廊尽头闪过一片白色塑料布，和一个来不及看清的蓝色车牌尾号。\n\n他把登记表翻到最后一页，压低声音说：“你不是来找人的。你是怕有人先找到你。”\n\n女人脸色刷地白了，嘴唇抖了抖，终于把一直攥在掌心里的半张单子递出来。那是一张被撕掉一半的转运单，上面只剩下时间、病区缩写，以及一个潦草得几乎认不出的签名。\n\n林砚接过那张纸时，耳边所有杂乱的谎音突然合成了一句完整的话。‘如果你还想活，就别查今晚这辆车。’",
      reviewStatus: DraftReviewStatus.PENDING,
    },
  });

  const draftV2 = await prisma.chapterDraft.create({
    data: {
      projectId: project.id,
      chapterPlanId: chapter1.id,
      version: 2,
      title: "她说来找弟弟，谎音却在喊救命",
      summary:
        "林砚在夜班值班室第一次听见谎音，意识到求助女人卷进的不是失踪案而是地下转运链，结尾拿到半张转运单，决定自己追下去。",
      body:
        "凌晨两点，夜班调解中心的灯白得像一层薄霜。林砚把空泡面桶踢进垃圾袋，正准备眯十分钟，玻璃门突然被撞开，一个女人跌跌撞撞闯了进来。\n\n“我来找我弟。”她扶着门框，声音压得很平，像是怕一旦抖起来就再也收不住。\n\n也就在她说完这句话的同一秒，林砚耳边多出了一句完全不同的声音。那声音轻得发虚，却像冰针一样扎进耳膜。不是‘找弟’，是‘快跑’。\n\n他猛地抬头。屋里只有他和这个女人，再没有第三个人。电风扇咔哒一声转过去，纸张边角被吹得翘起，女人的手指死死压着桌面，指节因为用力发白。\n\n林砚这几年夜班做得多，见过醉鬼、见过家暴、见过敲诈，也见过不少装可怜的人。他本能地觉得眼前这个女人在撒谎，可真正让他后背发凉的，是她每说一句，耳边都会多出一句不同的回声。\n\n“你弟弟什么时候不见的？”他拿起登记本，语气还是公事公办。\n\n“昨晚，在康宁医院。”\n\n回声紧跟着响起。‘别提医院。’\n\n林砚握笔的手停了一下。他故意低头写字，余光却落在女人袖口。那块已经干掉的暗红色痕迹，不像蹭到的果汁，更像血。她坐下时还下意识把袖子往里卷了卷，像生怕别人看见。\n\n“报警了吗？”\n\n“报了，警察说可能是成年人自己离开。”\n\n回声几乎贴着他耳朵笑了一声。‘他们知道。’\n\n林砚心口一沉。一个人在正常撒谎时，眼神会飘，会停顿，会重复修正。这个女人也有这些反应，但她更像在背一套别人教给她的说辞。她不是在骗他，她是在拼命把真正可怕的东西挡在话外面。\n\n门外传来金属轮子压过地砖的摩擦声。女人像触电一样回头，肩膀一下绷直。走廊尽头一闪而过的是白布、蓝色手套，还有一辆物流平板车的影子。那一幕很普通，可女人的瞳孔却猛地缩了。\n\n林砚顺着她的目光看过去，耳边的谎音忽然彻底乱了。有男人在骂，有女人在哭，最后全都重叠成一句含混不清的话。‘别让他们把人运出去。’\n\n他把登记本合上，第一次没有照流程继续问，而是压低声音说：“你弟弟不是失踪，对吧？”\n\n女人嘴唇动了动，脸上的血色一点点退干净。过了好几秒，她才把一直攥在掌心里的半张纸塞到林砚面前。纸边被撕得参差不齐，最上面印着康宁医院的字样，下面能认出来的只有时间、病区缩写和一个车牌尾号。\n\n“我不知道他们要运什么。”女人终于开口，声音轻得像是从嗓子里刮出来的，“但我弟昨晚给我发了最后一条消息，让我别去地下通道。”\n\n林砚盯着那半张转运单，耳边所有回声在这一刻突然合成一条清晰得不能再清晰的话。‘如果你继续查，下一辆车里的人就是你。’\n\n他缓缓把单子收进口袋，抬头看向门外黑掉一半的走廊灯，第一次知道，自己今晚接到的根本不是一单普通纠纷，而是一道已经裂开的死人口子。",
      metadataJson: {
        blurb: "夜班调解员第一次听见谎音，一脚踏进医院转运链的黑口。",
        tags: ["都市异能", "悬疑", "逆袭", "调查"],
      },
      reviewStatus: DraftReviewStatus.APPROVED,
    },
  });

  await prisma.$transaction([
    prisma.chapterPlan.update({
      where: { id: chapter1.id },
      data: {
        selectedDraftId: draftV2.id,
        status: "REVIEW",
      },
    }),
    prisma.chapterSummary.create({
      data: {
        projectId: project.id,
        chapterPlanId: chapter1.id,
        sourceDraftId: draftV2.id,
        content: draftV2.summary,
      },
    }),
    prisma.novelProject.update({
      where: { id: project.id },
      data: {
        chosenTopicCandidateId: candidate.id,
        currentStage: "演示项目已就绪",
      },
    }),
  ]);

  return {
    projectId: project.id,
    projectKey,
    draftIds: [draftV1.id, draftV2.id],
    chapterIds: [chapter1.id, chapter2.id, chapter3.id],
  };
}
