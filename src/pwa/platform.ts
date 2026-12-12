/** iPhone e iPad (o iPad novo se apresenta como Mac, mas tem tela de toque). */
export const isApple = () =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
