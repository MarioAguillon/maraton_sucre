/** El celular vibra distinto si quedó bien o si hay que mirar. */
export const vibrar = (bien: boolean) => navigator.vibrate?.(bien ? 70 : [90, 70, 90]);
