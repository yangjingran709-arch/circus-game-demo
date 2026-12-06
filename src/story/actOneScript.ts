export const actOneScript = [
  { speaker: 'formerDirector', text: '你就是买下马戏团的人？', reply: '是的' },
  { speaker: 'formerDirector', text: '合同已经签了。这里就交给你了。', reply: '...' },
  { speaker: 'formerDirector', text: '能不能把生意做起来，就看你的本事了。', reply: '...' },
  { speaker: 'formerDirector', text: '这是我最后剩下的几位演员。', reply: '...' },
  { speaker: 'formerDirector', text: '挑三只留下吧，算是我送给新团长的见面礼。', reply: '...' },
  { speaker: 'formerDirector', text: '至于剩下的那位……总会有别的去处。', reply: '选好了', action: 'choosePerformers' },
  { speaker: 'formerDirector', text: '我可没时间一直陪着你。走吧，让我来教你怎样运营。', reply: '洗耳恭听' },
] as const;
