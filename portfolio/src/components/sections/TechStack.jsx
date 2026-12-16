import React, { useEffect, useRef, useState } from 'react';
import { playStackTick } from '../../engines/audioEngine';
import SectionHeader from '../ui/SectionHeader';

const RAW_TOOLS = [
  {
    name: 'Paper',
    note: 'Paper — Rapid layout exploration & visual studies',
    svg: '<svg width="39" height="39" viewBox="0 0 39 39" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M39 24H24V6H6V24H24V39H0V6H6V0H39V24Z" fill="#81ADEC"/></svg>',
    mono: false,
  },
  {
    name: 'Framer',
    note: 'Framer — Portfolio sites, motion & live web builds',
    svg: '<svg viewBox="0 0 256 384" width="256" height="384" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid"><path fill="#fff" d="M0 0h256v128H128L0 0Zm0 128h128l128 128H128v128L0 256V128Z"/></svg>',
    mono: true,
  },
  {
    name: 'Figma',
    note: 'Figma — Systems, auto-layout, variables & dev handoff',
    svg: '<svg width="54" height="80" viewBox="0 0 54 80" fill="none" xmlns="http://www.w3.org/2000/svg"><g clip-path="url(#clip0_912_3)"><path d="M13.3333 80.0002C20.6933 80.0002 26.6667 74.0268 26.6667 66.6668V53.3335H13.3333C5.97333 53.3335 0 59.3068 0 66.6668C0 74.0268 5.97333 80.0002 13.3333 80.0002Z" fill="#0ACF83"/><path d="M0 39.9998C0 32.6398 5.97333 26.6665 13.3333 26.6665H26.6667V53.3332H13.3333C5.97333 53.3332 0 47.3598 0 39.9998Z" fill="#A259FF"/><path d="M0 13.3333C0 5.97333 5.97333 0 13.3333 0H26.6667V26.6667H13.3333C5.97333 26.6667 0 20.6933 0 13.3333Z" fill="#F24E1E"/><path d="M26.6667 0H40.0001C47.3601 0 53.3334 5.97333 53.3334 13.3333C53.3334 20.6933 47.3601 26.6667 40.0001 26.6667H26.6667V0Z" fill="#FF7262"/><path d="M53.3334 39.9998C53.3334 47.3598 47.3601 53.3332 40.0001 53.3332C32.6401 53.3332 26.6667 47.3598 26.6667 39.9998C26.6667 32.6398 32.6401 26.6665 40.0001 26.6665C47.3601 26.6665 53.3334 32.6398 53.3334 39.9998Z" fill="#1ABCFE"/></g><defs><clipPath id="clip0_912_3"><rect width="53.3333" height="80" fill="white"/></clipPath></defs></svg>',
    mono: false,
  },
  {
    name: 'Claude',
    note: 'Claude — Claude Code design-to-code workflows',
    svg: '<svg fill="#D97757" role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><title>Claude</title><path d="m4.7144 15.9555 4.7174-2.6471.079-.2307-.079-.1275h-.2307l-.7893-.0486-2.6956-.0729-2.3375-.0971-2.2646-.1214-.5707-.1215-.5343-.7042.0546-.3522.4797-.3218.686.0608 1.5179.1032 2.2767.1578 1.6514.0972 2.4468.255h.3886l.0546-.1579-.1336-.0971-.1032-.0972L6.973 9.8356l-2.55-1.6879-1.3356-.9714-.7225-.4918-.3643-.4614-.1578-1.0078.6557-.7225.8803.0607.2246.0607.8925.686 1.9064 1.4754 2.4893 1.8336.3643.3035.1457-.1032.0182-.0728-.164-.2733-1.3539-2.4467-1.445-2.4893-.6435-1.032-.17-.6194c-.0607-.255-.1032-.4674-.1032-.7285L6.287.1335 6.6997 0l.9957.1336.419.3642.6192 1.4147 1.0018 2.2282 1.5543 3.0296.4553.8985.2429.8318.091.255h.1579v-.1457l.1275-1.706.2368-2.0947.2307-2.6957.0789-.7589.3764-.9107.7468-.4918.5828.2793.4797.686-.0668.4433-.2853 1.8517-.5586 2.9021-.3643 1.9429h.2125l.2429-.2429.9835-1.3053 1.6514-2.0643.7286-.8196.85-.9046.5464-.4311h1.0321l.759 1.1293-.34 1.1657-1.0625 1.3478-.8804 1.1414-1.2628 1.7-.7893 1.36.0729.1093.1882-.0183 2.8535-.607 1.5421-.2794 1.8396-.3157.8318.3886.091.3946-.3278.8075-1.967.4857-2.3072.4614-3.4364.8136-.0425.0304.0486.0607 1.5482.1457.6618.0364h1.621l3.0175.2247.7892.522.4736.6376-.079.4857-1.2142.6193-1.6393-.3886-3.825-.9107-1.3113-.3279h-.1822v.1093l1.0929 1.0686 2.0035 1.8092 2.5075 2.3314.1275.5768-.3218.4554-.34-.0486-2.2039-1.6575-.85-.7468-1.9246-1.621h-.1275v.17l.4432.6496 2.3436 3.5214.1214 1.0807-.17.3521-.6071.2125-.6679-.1214-1.3721-1.9246L14.38 17.959l-1.1414-1.9428-.1397.079-.674 7.2552-.3156.3703-.7286.2793-.6071-.4614-.3218-.7468.3218-1.4753.3886-1.9246.3157-1.53.2853-1.9004.17-.6314-.0121-.0425-.1397.0182-1.4328 1.9672-2.1796 2.9446-1.7243 1.8456-.4128.164-.7164-.3704.0667-.6618.4008-.5889 2.386-3.0357 1.4389-1.882.929-1.0868-.0062-.1579h-.0546l-6.3385 4.1164-1.1293.1457-.4857-.4554.0608-.7467.2307-.2429 1.9064-1.3114Z"/></svg>',
    mono: false,
  },
  {
    name: 'Gemini',
    note: 'Gemini — Creative prototyping & research synthesis',
    svg: '<svg viewBox="0 0 296 298" xmlns="http://www.w3.org/2000/svg" width="296" height="298" fill="none"><mask id="gem_a" width="296" height="298" x="0" y="0" maskUnits="userSpaceOnUse" style="mask-type:alpha"><path fill="#3186FF" d="M141.201 4.886c2.282-6.17 11.042-6.071 13.184.148l5.985 17.37a184.004 184.004 0 0 0 111.257 113.049l19.304 6.997c6.143 2.227 6.156 10.91.02 13.155l-19.35 7.082a184.001 184.001 0 0 0-109.495 109.385l-7.573 20.629c-2.241 6.105-10.869 6.121-13.133.025l-7.908-21.296a184 184 0 0 0-109.02-108.658l-19.698-7.239c-6.102-2.243-6.118-10.867-.025-13.132l20.083-7.467A183.998 183.998 0 0 0 133.291 26.28l7.91-21.394Z"/></mask><g mask="url(#gem_a)"><g filter="url(#gem_b)"><ellipse cx="163" cy="149" fill="#3689FF" rx="196" ry="159"/></g><g filter="url(#gem_c)"><ellipse cx="33.5" cy="142.5" fill="#F6C013" rx="68.5" ry="72.5"/></g><g filter="url(#gem_d)"><ellipse cx="19.5" cy="148.5" fill="#F6C013" rx="68.5" ry="72.5"/></g><g filter="url(#gem_e)"><path fill="#FA4340" d="M194 10.5C172 82.5 65.5 134.333 22.5 135L144-66l50 76.5Z"/></g><g filter="url(#gem_f)"><path fill="#FA4340" d="M190.5-12.5C168.5 59.5 62 111.333 19 112L140.5-89l50 76.5Z"/></g><g filter="url(#gem_g)"><path fill="#14BB69" d="M194.5 279.5C172.5 207.5 66 155.667 23 155l121.5 201 50-76.5Z"/></g><g filter="url(#gem_h)"><path fill="#14BB69" d="M196.5 320.5C174.5 248.5 68 196.667 25 196l121.5 201 50-76.5Z"/></g></g><defs><filter id="gem_b" width="464" height="390" x="-69" y="-46" color-interpolation-filters="sRGB" filterUnits="userSpaceOnUse"><feFlood flood-opacity="0" result="BackgroundImageFix"/><feBlend in="SourceGraphic" in2="BackgroundImageFix" result="shape"/><feGaussianBlur result="effect1_foregroundBlur_69_17998" stdDeviation="18"/></filter><filter id="gem_c" width="265" height="273" x="-99" y="6" color-interpolation-filters="sRGB" filterUnits="userSpaceOnUse"><feFlood flood-opacity="0" result="BackgroundImageFix"/><feBlend in="SourceGraphic" in2="BackgroundImageFix" result="shape"/><feGaussianBlur result="effect1_foregroundBlur_69_17998" stdDeviation="32"/></filter><filter id="gem_d" width="265" height="273" x="-113" y="12" color-interpolation-filters="sRGB" filterUnits="userSpaceOnUse"><feFlood flood-opacity="0" result="BackgroundImageFix"/><feBlend in="SourceGraphic" in2="BackgroundImageFix" result="shape"/><feGaussianBlur result="effect1_foregroundBlur_69_17998" stdDeviation="32"/></filter><filter id="gem_e" width="299.5" height="329" x="-41.5" y="-130" color-interpolation-filters="sRGB" filterUnits="userSpaceOnUse"><feFlood flood-opacity="0" result="BackgroundImageFix"/><feBlend in="SourceGraphic" in2="BackgroundImageFix" result="shape"/><feGaussianBlur result="effect1_foregroundBlur_69_17998" stdDeviation="32"/></filter><filter id="gem_f" width="299.5" height="329" x="-45" y="-153" color-interpolation-filters="sRGB" filterUnits="userSpaceOnUse"><feFlood flood-opacity="0" result="BackgroundImageFix"/><feBlend in="SourceGraphic" in2="BackgroundImageFix" result="shape"/><feGaussianBlur result="effect1_foregroundBlur_69_17998" stdDeviation="32"/></filter><filter id="gem_g" width="299.5" height="329" x="-41" y="91" color-interpolation-filters="sRGB" filterUnits="userSpaceOnUse"><feFlood flood-opacity="0" result="BackgroundImageFix"/><feBlend in="SourceGraphic" in2="BackgroundImageFix" result="shape"/><feGaussianBlur result="effect1_foregroundBlur_69_17998" stdDeviation="32"/></filter><filter id="gem_h" width="299.5" height="329" x="-39" y="132" color-interpolation-filters="sRGB" filterUnits="userSpaceOnUse"><feFlood flood-opacity="0" result="BackgroundImageFix"/><feBlend in="SourceGraphic" in2="BackgroundImageFix" result="shape"/><feGaussianBlur result="effect1_foregroundBlur_69_17998" stdDeviation="32"/></filter></defs></svg>',
    mono: false,
  },
  {
    name: 'ChatGPT',
    note: 'ChatGPT — UX copy, edge-case mapping & rapid ideation',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="180.5 180.5 354.674 354.674"><path fill="#fff" d="M508.749 317.399c8.028-30.085.242-63.515-23.36-87.117-23.601-23.601-57.029-31.387-87.116-23.359-22.042-21.995-54.883-31.967-87.125-23.327-32.242 8.638-55.698 33.696-63.788 63.765-30.069 8.09-55.127 31.549-63.765 63.788-8.638 32.242 1.332 65.083 23.329 87.125-8.028 30.085-.241 63.515 23.36 87.117 23.601 23.601 57.029 31.388 87.117 23.359 22.041 21.995 54.885 31.967 87.124 23.329 32.242-8.638 55.698-33.695 63.788-63.764 30.07-8.091 55.127-31.549 63.765-63.789s-1.331-65.083-23.329-87.124zm-37.85-72.623c15.993 15.994 22.589 37.825 19.788 58.636l-75.11-43.366a10.23 10.23 0 0 0-10.232 0l-87.944 50.774v-33.294a6.59 6.59 0 0 1 3.275-5.689l66.968-38.663c26.534-14.821 60.702-10.951 83.257 11.602zm-113.062 66.368 40.438 23.347v46.694l-40.438 23.347-40.439-23.347v-46.694zm-93.061-41.451c.431-30.388 20.868-58.044 51.677-66.3 21.847-5.853 44.052-.649 60.674 12.18l-75.113 43.364a10.23 10.23 0 0 0-5.116 8.861v101.548l-28.833-16.647a6.59 6.59 0 0 1-3.289-5.682v-77.326zm-61.385 46.761c5.853-21.846 21.463-38.476 40.885-46.455v86.731c0 3.654 1.95 7.033 5.116 8.861l87.945 50.774-28.834 16.648a6.59 6.59 0 0 1-6.564.007l-66.968-38.663c-26.103-15.568-39.833-47.096-31.58-77.903M244.775 470.9c-15.994-15.994-22.589-37.825-19.789-58.636l75.11 43.366a10.24 10.24 0 0 0 10.232 0l87.945-50.774v33.293a6.59 6.59 0 0 1-3.276 5.69l-66.968 38.663c-26.534 14.82-60.702 10.95-83.257-11.602zm206.122-24.918c-.431 30.389-20.868 58.045-51.677 66.301-21.847 5.853-44.052.649-60.673-12.181l75.112-43.364a10.23 10.23 0 0 0 5.116-8.861V346.329l28.834 16.648a6.59 6.59 0 0 1 3.288 5.682v77.326zm61.385-46.761c-5.853 21.847-21.463 38.476-40.885 46.455v-86.73a10.23 10.23 0 0 0-5.116-8.861l-87.945-50.774 28.834-16.648a6.59 6.59 0 0 1 6.564-.008l66.968 38.663c26.103 15.569 39.834 47.097 31.58 77.903"/></svg>',
    mono: true,
  },
  {
    name: 'GitHub',
    note: 'GitHub — Version control, PR reviews & deployments',
    svg: '<svg viewBox="0 0 1024 1024" fill="none" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" clip-rule="evenodd" d="M8 0C3.58 0 0 3.58 0 8C0 11.54 2.29 14.53 5.47 15.59C5.87 15.66 6.02 15.42 6.02 15.21C6.02 15.02 6.01 14.39 6.01 13.72C4 14.09 3.48 13.23 3.32 12.78C3.23 12.55 2.84 11.84 2.5 11.65C2.22 11.5 1.82 11.13 2.49 11.12C3.12 11.11 3.57 11.7 3.72 11.94C4.44 13.15 5.59 12.81 6.05 12.6C6.12 12.08 6.33 11.73 6.56 11.53C4.78 11.33 2.92 10.64 2.92 7.58C2.92 6.71 3.23 5.99 3.74 5.43C3.66 5.23 3.38 4.41 3.82 3.31C3.82 3.31 4.49 3.1 6.02 4.13C6.66 3.95 7.34 3.86 8.02 3.86C8.7 3.86 9.38 3.95 10.02 4.13C11.55 3.09 12.22 3.31 12.22 3.31C12.66 4.41 12.38 5.23 12.3 5.43C12.81 5.99 13.12 6.7 13.12 7.58C13.12 10.65 11.25 11.33 9.47 11.53C9.76 11.78 10.01 12.26 10.01 13.01C10.01 14.08 10 14.94 10 15.21C10 15.42 10.15 15.67 10.55 15.59C13.71 14.53 16 11.53 16 8C16 3.58 12.42 0 8 0Z" transform="scale(64)" fill="#ffffff"/></svg>',
    mono: true,
  },
  {
    name: 'Notion',
    note: 'Notion — Design guides, tokens & developer handoff docs',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="268" preserveAspectRatio="xMidYMid" viewBox="0 0 256 268"><path fill="#FFF" d="M16.092 11.538 164.09.608c18.179-1.56 22.85-.508 34.28 7.801l47.243 33.282C253.406 47.414 256 48.975 256 55.207v182.527c0 11.439-4.155 18.205-18.696 19.24L65.44 267.378c-10.913.517-16.11-1.043-21.825-8.327L8.826 213.814C2.586 205.487 0 199.254 0 191.97V29.726c0-9.352 4.155-17.153 16.092-18.188Z"/><path d="M164.09.608 16.092 11.538C4.155 12.573 0 20.374 0 29.726v162.245c0 7.284 2.585 13.516 8.826 21.843l34.789 45.237c5.715 7.284 10.912 8.844 21.825 8.327l171.864-10.404c14.532-1.035 18.696-7.801 18.696-19.24V55.207c0-5.911-2.336-7.614-9.21-12.66l-1.185-.856L198.37 8.409C186.94.1 182.27-.952 164.09.608ZM69.327 52.22c-14.033.945-17.216 1.159-25.186-5.323L23.876 30.778c-2.06-2.086-1.026-4.69 4.163-5.207l142.274-10.395c11.947-1.043 18.17 3.12 22.842 6.758l24.401 17.68c1.043.525 3.638 3.637.517 3.637L71.146 52.095l-1.819.125Zm-16.36 183.954V81.222c0-6.767 2.077-9.887 8.3-10.413L230.02 60.93c5.724-.517 8.31 3.12 8.31 9.879v153.917c0 6.767-1.044 12.49-10.387 13.008l-161.487 9.361c-9.343.517-13.489-2.594-13.489-10.921ZM212.377 89.53c1.034 4.681 0 9.362-4.681 9.897l-7.783 1.542v114.404c-6.758 3.637-12.981 5.715-18.18 5.715-8.308 0-10.386-2.604-16.609-10.396l-50.898-80.079v77.476l16.1 3.646s0 9.362-12.989 9.362l-35.814 2.077c-1.043-2.086 0-7.284 3.63-8.318l9.351-2.595V109.823l-12.98-1.052c-1.044-4.68 1.55-11.439 8.826-11.965l38.426-2.585 52.958 81.113v-71.76l-13.498-1.552c-1.043-5.733 3.111-9.896 8.3-10.404l35.84-2.087Z"/></svg>',
    mono: false,
  },
  {
    name: 'Obsidian',
    note: 'Obsidian — Design notes, research & knowledge graph',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="332" preserveAspectRatio="xMidYMid" viewBox="0 0 256 332"><defs><radialGradient id="obs_a" cx="72.819%" cy="96.934%" r="163.793%" fx="72.819%" fy="96.934%" gradientTransform="rotate(-104 11141.322 0)"><stop offset="0%" stop-color="#FFF" stop-opacity=".4"/><stop offset="100%" stop-opacity=".1"/></radialGradient><radialGradient id="obs_b" cx="52.917%" cy="90.632%" r="190.361%" fx="52.917%" fy="90.632%" gradientTransform="rotate(-82 10746.75 0)"><stop offset="0%" stop-color="#FFF" stop-opacity=".6"/><stop offset="100%" stop-color="#FFF" stop-opacity=".1"/></radialGradient><radialGradient id="obs_c" cx="31.174%" cy="97.138%" r="178.714%" fx="31.174%" fy="97.138%" gradientTransform="rotate(-77 10724.606 0)"><stop offset="0%" stop-color="#FFF" stop-opacity=".8"/><stop offset="100%" stop-color="#FFF" stop-opacity=".4"/></radialGradient><radialGradient id="obs_d" cx="71.813%" cy="99.994%" r="92.086%" fx="71.813%" fy="99.994%" gradientTransform="translate(0 22251839.658) skewY(-90)"><stop offset="0%" stop-color="#FFF" stop-opacity=".3"/><stop offset="100%" stop-opacity=".3"/></radialGradient><radialGradient id="obs_e" cx="117.013%" cy="34.769%" r="328.729%" fx="117.013%" fy="34.769%" gradientTransform="rotate(102 -1004.443 0)"><stop offset="0%" stop-color="#FFF" stop-opacity="0"/><stop offset="100%" stop-color="#FFF" stop-opacity=".2"/></radialGradient><radialGradient id="obs_f" cx="-9.431%" cy="8.712%" r="153.492%" fx="-9.431%" fy="8.712%" gradientTransform="rotate(45 1674.397 0)"><stop offset="0%" stop-color="#FFF" stop-opacity=".2"/><stop offset="100%" stop-color="#FFF" stop-opacity=".4"/></radialGradient><radialGradient id="obs_g" cx="103.902%" cy="-22.172%" r="394.771%" fx="103.902%" fy="-22.172%" gradientTransform="rotate(80 3757.522 0)"><stop offset="0%" stop-color="#FFF" stop-opacity=".1"/><stop offset="100%" stop-color="#FFF" stop-opacity=".3"/></radialGradient><radialGradient id="obs_h" cx="99.348%" cy="89.193%" r="203.824%" fx="99.348%" fy="89.193%" gradientTransform="translate(0 -38783246.548) skewY(-90)"><stop offset="0%" stop-color="#FFF" stop-opacity=".2"/><stop offset="50%" stop-color="#FFF" stop-opacity=".2"/><stop offset="100%" stop-color="#FFF" stop-opacity=".3"/></radialGradient></defs><path fill-opacity=".3" d="M209.056 308.305c-2.043 14.93-16.738 26.638-31.432 22.552-20.823-5.658-44.946-14.616-66.634-16.266l-33.317-2.515a22.002 22.002 0 0 1-14.144-6.522L6.167 246.778a21.766 21.766 0 0 1-4.244-24.124s35.36-77.478 36.775-81.485c1.257-4.008 6.13-39.211 8.958-58.07a22.002 22.002 0 0 1 7.072-12.965L122.462 9.47a22.002 22.002 0 0 1 31.903 2.672l57.048 71.978a23.18 23.18 0 0 1 4.872 14.38c0 13.594 1.179 41.646 8.8 59.72a236.756 236.756 0 0 0 27.974 45.732 11.001 11.001 0 0 1 .786 12.258c-4.95 8.408-14.851 24.595-28.76 45.26a111.738 111.738 0 0 0-16.108 46.834h.079Z"/><path fill="#6C31E3" d="M209.606 305.79c-2.043 15.009-16.737 26.717-31.432 22.71-20.744-5.737-44.79-14.695-66.555-16.345L78.38 309.64a21.923 21.923 0 0 1-14.144-6.6L6.874 244.106a21.923 21.923 0 0 1-4.243-24.36s35.438-77.792 36.774-81.878c1.336-4.007 6.13-39.289 8.958-58.305a22.002 22.002 0 0 1 7.072-13.044L123.17 5.621a22.002 22.002 0 0 1 31.902 2.75l56.97 72.292a23.338 23.338 0 0 1 4.871 14.38c0 13.673 1.18 41.804 8.723 59.955a238.092 238.092 0 0 0 27.974 45.969 11.001 11.001 0 0 1 .864 12.336c-5.03 8.487-14.851 24.674-28.838 45.497a112.603 112.603 0 0 0-16.03 46.99Z"/><path fill="url(#obs_a)" d="M70.365 307.44c26.638-53.983 25.93-92.722 14.537-120.225-10.372-25.459-29.781-41.489-45.025-51.468a19.233 19.233 0 0 1-1.415 4.243L2.631 219.747a21.923 21.923 0 0 0 4.321 24.36l57.284 58.933a23.762 23.762 0 0 0 6.129 4.4Z"/><path fill="url(#obs_b)" d="M142.814 197.902a86.025 86.025 0 0 1 21.06 4.793c21.844 8.172 41.724 26.56 58.147 61.999 1.179-2.043 2.357-4.008 3.615-5.894a960.226 960.226 0 0 0 28.838-45.497 11.001 11.001 0 0 0-.786-12.336 238.092 238.092 0 0 1-28.052-45.969c-7.544-18.073-8.644-46.282-8.723-59.955 0-5.186-1.65-10.294-4.871-14.38l-56.97-72.292-.943-1.178c4.165 13.75 3.93 24.752 1.336 34.731-2.357 9.272-6.757 17.68-11.394 26.56-1.571 2.986-3.143 6.05-4.636 9.193a110.01 110.01 0 0 0-12.415 45.576c-.786 19.016 3.064 42.825 15.716 74.65h.078Z"/><path fill="url(#obs_c)" d="M142.736 197.902c-12.652-31.824-16.502-55.633-15.716-74.65.786-18.858 6.286-33.002 12.415-45.575l4.715-9.193c4.558-8.88 8.88-17.288 11.315-26.56a61.684 61.684 0 0 0-1.336-34.731c-8.136-8.94-21.96-9.642-30.96-1.572L55.436 66.519a22.002 22.002 0 0 0-7.072 13.044l-8.25 54.69c0 .55-.158 1.022-.236 1.572 15.244 9.901 34.574 25.931 45.025 51.312 2.043 5.029 3.772 10.294 5.029 16.03a157.157 157.157 0 0 1 52.805-5.343v.078Z"/><path fill="url(#obs_d)" d="M178.253 328.5c14.616 4.007 29.31-7.701 31.353-22.789a120.225 120.225 0 0 1 12.494-41.017c-16.502-35.44-36.382-53.827-58.148-61.999-23.18-8.643-48.404-5.736-74.021.472 5.736 26.01 2.357 60.034-19.487 104.273 2.436 1.257 5.186 1.965 7.936 2.2l34.496 2.593c18.701 1.336 46.597 11.001 65.377 16.266Z"/><path fill="url(#obs_e)" d="M127.177 122.074c-.864 18.859 1.493 40.39 14.144 72.135l-3.929-.393c-11.394-33.081-13.908-50.054-13.044-69.149.786-19.094 6.994-33.789 13.123-46.361 1.571-3.143 5.186-9.037 6.758-12.023 4.557-8.879 7.622-13.515 10.215-21.609 3.772-11.315 2.986-16.658 2.514-22.001 2.908 19.251-8.172 35.988-16.501 53.04a113.939 113.939 0 0 0-13.358 46.361h.078Z"/><path fill="url(#obs_f)" d="M88.674 188.551c1.571 3.458 2.907 6.287 3.85 10.608l-3.379.786c-1.336-5.029-2.357-8.643-4.322-12.965-11.472-26.953-29.86-40.861-44.79-51.076 18.074 9.744 36.697 25.066 48.64 52.647Z"/><path fill="url(#obs_g)" d="M92.681 202.617c6.286 29.467-.786 66.948-21.609 103.409 17.445-36.146 25.931-70.8 18.859-102.938l2.75-.55v.079Z"/><path fill="url(#obs_h)" d="M164.659 199.867c34.181 12.808 47.383 40.86 57.205 64.355-12.18-24.516-29.074-51.626-58.462-61.684-22.317-7.7-41.175-6.758-73.471.55l-.707-3.143c34.26-7.858 52.176-8.8 75.435 0v-.078Z"/></svg>',
    mono: false,
  },
  {
    name: 'OpenCode',
    note: 'OpenCode — Terminal AI agent for prototyping & UI polish',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd"><title>opencode</title><path d="M16 6H8v12h8V6zm4 16H4V2h16v20z"/></svg>',
    mono: true,
  },
];

const BAYER4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

const GRID = 34;
const ICON_PX = 38;
const SPACING = 122;
const BASE_SPEED = 54;

function hash2(x, y, seed) {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

function recolorMonoSvg(svgStr, color) {
  let s = svgStr;
  s = s.replace(/currentColor/gi, color);
  s = s.replace(/fill="#fff"/gi, `fill="${color}"`);
  s = s.replace(/fill="#ffffff"/gi, `fill="${color}"`);
  s = s.replace(/fill="#000"/gi, `fill="${color}"`);
  s = s.replace(/fill="#000000"/gi, `fill="${color}"`);
  if (!/fill="(?!none)/i.test(s)) {
    s = s.replace(/<svg /i, `<svg fill="${color}" `);
  }
  return s;
}

function ensureSvgSize(svgStr) {
  let s = svgStr.trim();
  if (!/xmlns=/i.test(s)) {
    s = s.replace(/<svg /i, '<svg xmlns="http://www.w3.org/2000/svg" ');
  }
  s = s.replace(/(<svg [^>]*?)\s+width="[^"]*"/i, '$1');
  s = s.replace(/(<svg [^>]*?)\s+height="[^"]*"/i, '$1');
  s = s.replace(/<svg /i, '<svg width="96" height="96" ');
  return s;
}

function loadSvgImage(svgStr) {
  return new Promise((resolve) => {
    const img = new Image();
    const encoded = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgStr);
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = encoded;
  });
}

async function compileIconsForTheme(theme) {
  const monoInk = theme === 'light' ? '#14171D' : '#F4F4F5';
  const results = [];

  for (let idx = 0; idx < RAW_TOOLS.length; idx++) {
    const t = RAW_TOOLS[idx];
    let svg = ensureSvgSize(t.svg);
    if (t.mono) {
      svg = recolorMonoSvg(svg, monoInk);
    }

    const img = await loadSvgImage(svg);
    if (!img) continue;

    const hi = document.createElement('canvas');
    hi.width = 96;
    hi.height = 96;
    const hctx = hi.getContext('2d');
    if (!hctx) continue;

    const pad = 8;
    const avail = 96 - pad * 2;
    const aspect = (img.naturalWidth || 96) / (img.naturalHeight || 96);
    let dw = avail;
    let dh = avail;
    if (aspect > 1) dh = avail / aspect;
    else dw = avail * aspect;
    hctx.drawImage(img, (96 - dw) / 2, (96 - dh) / 2, dw, dh);

    const lo = document.createElement('canvas');
    lo.width = GRID;
    lo.height = GRID;
    const lctx = lo.getContext('2d');
    if (!lctx) continue;
    lctx.imageSmoothingEnabled = true;
    lctx.drawImage(hi, 0, 0, GRID, GRID);
    const data = lctx.getImageData(0, 0, GRID, GRID).data;

    const pixels = [];
    for (let y = 0; y < GRID; y++) {
      for (let x = 0; x < GRID; x++) {
        const off = (y * GRID + x) * 4;
        const a = data[off + 3];
        if (a < 38) continue;
        const r = data[off];
        const g = data[off + 1];
        const b = data[off + 2];
        const nx = (x + 0.5) / GRID - 0.5;
        const ny = (y + 0.5) / GRID - 0.5;
        const bayer = BAYER4[y & 3][x & 3] / 16;
        const rnd1 = hash2(x, y, idx + 1);
        const rnd2 = hash2(y, x, idx + 17);
        pixels.push({
          nx,
          ny,
          r,
          g,
          b,
          a: a / 255,
          bayer,
          dx: 0.45 + rnd1 * 0.95,
          dy: (rnd2 - 0.5) * 2.0,
        });
      }
    }

    results.push({
      idx,
      name: t.name,
      note: t.note,
      bitmap: hi,
      pixels,
    });
  }

  return results;
}

export default function TechStack({ theme = 'dark' }) {
  const frameRef = useRef(null);
  const canvasRef = useRef(null);
  const tooltipRef = useRef(null);
  const compiledRef = useRef([]);
  const pointerRef = useRef({ x: -9999, y: -9999, inside: false });
  const scrollRef = useRef(0);
  const speedRef = useRef(BASE_SPEED);
  const hoveredNameRef = useRef(null);

  const [activeNote, setActiveNote] = useState(null);

  useEffect(() => {
    let cancelled = false;
    compileIconsForTheme(theme).then((icons) => {
      if (!cancelled) compiledRef.current = icons;
    });
    return () => {
      cancelled = true;
    };
  }, [theme]);

  useEffect(() => {
    const frameEl = frameRef.current;
    const canvas = canvasRef.current;
    const tooltipEl = tooltipRef.current;
    if (!frameEl || !canvas || !tooltipEl) return undefined;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return undefined;

    let width = 960;
    let height = 176;

    const resizeCanvas = () => {
      const rect = frameEl.getBoundingClientRect();
      width = Math.max(300, rect.width);
      height = Math.max(120, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resizeCanvas();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resizeCanvas) : null;
    ro?.observe(frameEl);
    window.addEventListener('resize', resizeCanvas);

    let rafId = 0;
    let lastTime = performance.now();
    let isInView = true;

    const startLoop = () => {
      if (rafId || !isInView || document.hidden) return;
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(renderFrame);
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const renderFrame = (now) => {
      if (!isInView || document.hidden) {
        rafId = 0;
        return;
      }
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const compiledTools = compiledRef.current;
      const pointer = pointerRef.current;
      const targetSpeed = pointer.inside ? 0 : BASE_SPEED;
      speedRef.current += (targetSpeed - speedRef.current) * Math.min(1, dt * 8);

      const totalTrack = Math.max(1, compiledTools.length * SPACING);
      scrollRef.current = (scrollRef.current + speedRef.current * dt) % totalTrack;

      ctx.clearRect(0, 0, width, height);

      if (compiledTools.length > 0) {
        const halfW = width * 0.5;
        const centerY = height * 0.52;
        const startIndex = Math.floor((scrollRef.current - SPACING) / SPACING);
        const endIndex = Math.ceil((scrollRef.current + width + SPACING) / SPACING);

        let nextHover = null;
        let bestHoverDist = 36;

        for (let i = startIndex; i <= endIndex; i++) {
          const toolIdx = ((i % compiledTools.length) + compiledTools.length) % compiledTools.length;
          const tool = compiledTools[toolIdx];

          const rawX = i * SPACING - scrollRef.current;
          if (rawX < -SPACING || rawX > width + SPACING) continue;

          const u = (rawX - halfW) / halfW;
          const absU = Math.abs(u);

          // 3D cylindrical / perspective stretch projection
          const clampedU = Math.max(-1.15, Math.min(1.15, u));
          const theta = clampedU * 1.12;
          const cosT = Math.max(0.28, Math.cos(theta));
          const sinT = Math.sin(theta);

          const drawX = halfW + sinT * (halfW * 1.04);
          const drawY = centerY + (1 - cosT) * 16;
          const scaleX = 0.52 + 0.62 * cosT;
          const scaleY = 0.78 + 0.34 * cosT;
          const skewY = sinT * 0.14;

          let isHovered = false;
          if (pointer.inside && absU < 0.88) {
            const dx = pointer.x - drawX;
            const dy = pointer.y - drawY;
            const dist = Math.hypot(dx, dy);
            if (dist < bestHoverDist) {
              bestHoverDist = dist;
              isHovered = true;
              nextHover = {
                idx: tool.idx,
                name: tool.name,
                note: tool.note,
                screenX: drawX,
                screenY: drawY - ICON_PX * scaleY * 0.55,
              };
            }
          }

          const hoverBoost = isHovered ? 1.12 : 1.0;
          const finalSX = scaleX * hoverBoost;
          const finalSY = scaleY * hoverBoost;
          const baseSize = ICON_PX;

          const edgeStart = 0.54;
          const edgeEnd = 1.04;
          let edgeT = 0;
          let edgeDir = 0;

          if (absU > edgeStart) {
            edgeT = Math.max(0, Math.min(1, (absU - edgeStart) / (edgeEnd - edgeStart)));
            edgeDir = u < 0 ? -1 : 1;
          }

          if (edgeT <= 0.005) {
            ctx.save();
            ctx.globalAlpha = isHovered ? 1 : 0.94;
            ctx.translate(drawX, drawY - (isHovered ? 3 : 0));
            ctx.transform(finalSX, skewY, 0, finalSY, 0, 0);
            ctx.drawImage(tool.bitmap, -baseSize / 2, -baseSize / 2, baseSize, baseSize);
            ctx.restore();
            continue;
          }

          const cellW = (baseSize / GRID) * finalSX;
          const cellH = (baseSize / GRID) * finalSY;
          const pixels = tool.pixels;

          for (let k = 0; k < pixels.length; k++) {
            const p = pixels[k];
            const sweepPos = edgeDir < 0 ? p.nx + 0.5 : 0.5 - p.nx;
            const threshold = sweepPos * 0.42 + p.bayer * 0.58;
            const localP = Math.max(0, Math.min(1, (edgeT * 1.48 - threshold * 0.62) / 0.58));
            if (localP >= 0.99) continue;

            const driftEase = localP * localP;
            const hx = p.nx * baseSize * finalSX;
            const hy = p.ny * baseSize * finalSY + p.nx * baseSize * skewY;
            const scatterX = edgeDir * driftEase * (46 * p.dx) * 1.18;
            const scatterY = driftEase * (26 * p.dy);

            let px = drawX + hx + scatterX;
            let py = drawY + hy + scatterY;
            if (localP > 0.08) {
              px = Math.round(px * 0.5) * 2;
              py = Math.round(py * 0.5) * 2;
            }

            const sizeMul = 1.08 - localP * 0.52;
            const pw = Math.max(1.25, cellW * sizeMul);
            const ph = Math.max(1.25, cellH * sizeMul);
            const alpha = p.a * (1 - Math.pow(localP, 1.35)) * 0.94;
            if (alpha <= 0.02) continue;

            ctx.fillStyle = `rgba(${p.r},${p.g},${p.b},${alpha.toFixed(3)})`;
            ctx.fillRect(px - pw * 0.5, py - ph * 0.5, pw, ph);
          }
        }

        if (nextHover) {
          if (hoveredNameRef.current !== nextHover.name) {
            hoveredNameRef.current = nextHover.name;
            setActiveNote(nextHover.note);
            playStackTick(nextHover.idx);
          }
          tooltipEl.textContent = nextHover.name;
          tooltipEl.style.left = `${nextHover.screenX.toFixed(1)}px`;
          tooltipEl.style.top = `${Math.max(38, nextHover.screenY).toFixed(1)}px`;
          tooltipEl.classList.add('is-visible');
        } else if (hoveredNameRef.current) {
          hoveredNameRef.current = null;
          setActiveNote(null);
          tooltipEl.classList.remove('is-visible');
        }
      }

      rafId = 0;
      if (isInView && !document.hidden) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    let io = null;
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        (entries) => {
          isInView = Boolean(entries[0]?.isIntersecting);
          if (isInView && !document.hidden) startLoop();
          else stopLoop();
        },
        { rootMargin: '80px 0px', threshold: 0.01 }
      );
      io.observe(frameEl);
    }

    const onVisibilityChange = () => {
      if (!document.hidden && isInView) startLoop();
      else stopLoop();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    startLoop();

    return () => {
      stopLoop();
      io?.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      ro?.disconnect();
      window.removeEventListener('resize', resizeCanvas);
    };
  }, []);

  return (
    <section className="grid-band" id="stack" aria-label="Tools and stack">
      <div className="grid-cell">
        <SectionHeader
          title="Stack"
          className="stack-section-head"
          rightSlot={
            <span className={`stack-sub${activeNote ? ' is-active' : ''}`} id="stackNote">
              {activeNote || 'Tools I design & build with'}
            </span>
          }
        />

        <div
          ref={frameRef}
          className="stack-marquee-frame"
          aria-label="Tool stack marquee: Paper, Framer, Figma, Claude, Gemini, ChatGPT, GitHub, Notion, Obsidian, OpenCode"
          onPointerMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            pointerRef.current = {
              x: e.clientX - rect.left,
              y: e.clientY - rect.top,
              inside: true,
            };
          }}
          onPointerLeave={() => {
            pointerRef.current = { x: -9999, y: -9999, inside: false };
            hoveredNameRef.current = null;
            setActiveNote(null);
            tooltipRef.current?.classList.remove('is-visible');
          }}
        >
          <canvas ref={canvasRef} className="stack-marquee-canvas" />
          <div ref={tooltipRef} className="stack-tool-tooltip" role="tooltip" />
        </div>
      </div>
    </section>
  );
}
