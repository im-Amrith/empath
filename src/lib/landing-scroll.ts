/**
 * Module-level mutable ref shared between the R3F Canvas
 * (which writes scroll.offset every frame) and the regular
 * DOM layer (PortalOverlay) which reads it via rAF.
 */
export const landingScrollRef = { current: 0 };
