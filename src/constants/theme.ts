// 全应用共用的颜色。界面以黑白灰为主，红色和橙色只用于风险等级和删除操作。
export const Colors = {
  page: '#F2F4F7', // 页面底色
  card: '#FFFFFF', // 卡片底色
  fill: '#E4E7EC', // 图标底、占位条、提示条
  border: '#E4E7EC', // 卡片边框、分隔线
  outline: '#98A2B3', // 输入框和未选中选项的边框
  text: '#101828', // 正文，也是主按钮的底色
  textSecondary: '#475467', // 次要文字
  danger: '#B42318', // 删除操作
};

// 卡片的共同外观，各处再加上自己的内边距和排列方式
export const cardStyle = {
  borderWidth: 1,
  borderColor: Colors.border,
  borderRadius: 14,
  backgroundColor: Colors.card,
};
