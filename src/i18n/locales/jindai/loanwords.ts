export const LOANWORDS = {
  Inspiration: { spelling: "烟士披里纯", meaning: "灵感", kind: "旧译" },
  Telephone: { spelling: "德律风", meaning: "电话", kind: "旧译" },
  Humour: { spelling: "幽默", meaning: "诙谐风趣", kind: "旧译" },
  Salon: { spelling: "沙龙", meaning: "文艺聚会，法语借词", kind: "借词" },
  Modern: { spelling: "摩登", meaning: "时髦，合乎时尚", kind: "借词" },
  Miss: { spelling: "密斯", meaning: "小姐，称呼用语", kind: "旧译" },
  Camera: { spelling: "开麦拉", meaning: "摄影机", kind: "有据音译" },
  Index: { spelling: "引得", meaning: "书刊索引", kind: "有据音译" },
  Science: { spelling: "赛因斯", meaning: "科学", kind: "旧译" },
  Democracy: { spelling: "德谟克拉西", meaning: "民主", kind: "旧译" },
  Start: { spelling: "斯达脱", meaning: "开始", kind: "本作戏拟" },
  Save: { spelling: "赛孚", meaning: "存档", kind: "本作戏拟" },
  Codex: { spelling: "科代克斯", meaning: "图鉴", kind: "本作戏拟" },
  Dash: { spelling: "达许", meaning: "冲刺", kind: "本作戏拟" },
  Parry: { spelling: "派里", meaning: "招架", kind: "本作戏拟" },
  Combo: { spelling: "康波", meaning: "连招", kind: "本作戏拟" },
  Boss: { spelling: "鲍司", meaning: "首领", kind: "本作戏拟" },
  Rematch: { spelling: "里麦赤", meaning: "再战", kind: "本作戏拟" },
  "O.K.": { spelling: "欧凯", meaning: "好，照办", kind: "本作戏拟" },
  Extra: { spelling: "爱克斯特拉", meaning: "报纸的号外", kind: "本作戏拟" },
  Proof: { spelling: "普鲁夫", meaning: "付印前的校样", kind: "本作戏拟" },
  Interview: { spelling: "英特维攸", meaning: "采访", kind: "本作戏拟" },
  Match: { spelling: "麦赤", meaning: "比试，对局", kind: "本作戏拟" },
} as const;

export function loan(word: keyof typeof LOANWORDS): string {
  return LOANWORDS[word].spelling;
}
