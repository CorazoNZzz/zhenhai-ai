export function fakeRequest<T>(data: T, delay = 600): Promise<T> {
  return new Promise((resolve) => {
    setTimeout(() => resolve(data), delay);
  });
}

export const placeHolderMessage = '原型占位，可按镇海模板适配/可接入真实接口替换';
