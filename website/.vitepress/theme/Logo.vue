<!-- 标志。直接写入页面，而非使用图片，使 A 的蓝色笔画和 F 顶端的斜切可以单独移动 -->
<template>
  <svg class="logo-mark" viewBox="158 1300 3044 760" role="img" aria-label="AKIGF">
    <g transform="translate(158 2046.5) scale(1 -1)">
      <g transform="translate(-6 0)">
        <path d="M446 732 743 0H563L507 148H230L283 291H453L366 519Z" />
        <path class="stroke" fill="#00AEF0" d="M6 0 295 732H446L366 519 283 291 230 148 176 0Z" />
      </g>
      <path transform="translate(699 0)" d="M460 440L765 0L545 0L335 307L243 207L243 0L72 0L72 732L243 732L243 412L522 732L733 732Z" />
      <path transform="translate(1470 0)" d="M243 0L72 0L72 732L243 732Z" />
      <path
        transform="translate(1782 0)"
        d="M396 271L396 417L692 417L692 113Q657 54 579.5 20.5Q502 -13 409 -13Q300 -13 215.5 35Q131 83 84.5 169.5Q38 256 38 367Q38 480 86.5 566.5Q135 653 219 699.5Q303 746 407 746Q480 746 539.5 723Q599 700 638.5 661Q678 622 694 574L552 492Q531 539 493.5 565Q456 591 404 591Q351 591 308 564Q265 537 240 486.5Q215 436 215 367Q215 262 270.5 201.5Q326 141 419 141Q489 141 526 178L526 271Z"
      />
      <g transform="translate(2482 0)">
        <path d="M72 583H243V423H529V275H243V0H72Z" />
        <!-- 内层的 svg 仅显示自身范围内的部分，斜切移出后即不可见 -->
        <svg x="72" y="583" width="490" height="149" viewBox="72 583 490 149">
          <path fill="#FFE500" d="M72 583H562V732H72Z" />
          <path class="cuts" fill="#0C0F12" d="M332 583H372L475 732H435ZM419 583H459L562 732H522Z" />
        </svg>
      </g>
    </g>
  </svg>
</template>

<style scoped>
.logo-mark {
  height: 24px;
  fill: var(--vp-c-text-1);
}
</style>
