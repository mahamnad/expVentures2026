import React from 'react';
import Svg, { Circle, Ellipse, Path, G } from 'react-native-svg';
import { useApp } from '../store';

// Kangaroo with a baby (joey) in her pouch. Used as the app logo, tab icon and home mascot.
// `scarf` and `flower` are accessories unlocked in the rewards shop.
export function Roo({ size = 120, bg = true, scarf = false, flower = false }: { size?: number; bg?: boolean; scarf?: boolean; flower?: boolean }) {
  const { c } = useApp();
  return (
    <Svg width={size} height={size * 1.1} viewBox="0 0 200 220">
      {bg && <Circle cx={100} cy={112} r={96} fill={c.primarySoft} />}
      <Path d="M62 178 C22 196 6 160 30 140 C40 168 66 166 84 158 Z" fill="#B87A45" />
      <Ellipse cx={98} cy={140} rx={44} ry={62} fill="#D4975F" />
      <Ellipse cx={118} cy={168} rx={24} ry={28} fill="#C58650" />
      <Path d="M104 192 Q118 182 150 190 Q156 200 146 203 L104 203 Q96 199 104 192Z" fill="#B87A45" />
      <Ellipse cx={104} cy={88} rx={20} ry={26} fill="#D4975F" />
      <Ellipse cx={106} cy={58} rx={22} ry={24} fill="#D4975F" />
      <G rotation={-14} origin="90, 28">
        <Ellipse cx={90} cy={28} rx={7} ry={20} fill="#D4975F" />
        <Ellipse cx={90} cy={30} rx={3.4} ry={14} fill="#F2C7B0" />
      </G>
      <G rotation={12} origin="115, 25">
        <Ellipse cx={115} cy={25} rx={7} ry={20} fill="#D4975F" />
        <Ellipse cx={115} cy={27} rx={3.4} ry={14} fill="#F2C7B0" />
      </G>
      <Ellipse cx={124} cy={68} rx={15} ry={11} fill="#F3DDBF" />
      <Ellipse cx={136} cy={66} rx={4.2} ry={3.4} fill="#4A3426" />
      <Circle cx={112} cy={54} r={3.4} fill="#2B1D14" />
      <Circle cx={113.2} cy={52.8} r={1.1} fill="#fff" />
      <Ellipse cx={108} cy={66} rx={5} ry={3} fill="#EDA489" opacity={0.6} />
      <Path d="M122 75 Q128 79 134 74" stroke="#4A3426" strokeWidth={1.8} fill="none" strokeLinecap="round" />
      {flower && (
        <G>
          <Circle cx={97} cy={44} r={4} fill="#F5B83D" />
          <Circle cx={97} cy={38} r={3} fill="#fff" /><Circle cx={103} cy={44} r={3} fill="#fff" />
          <Circle cx={97} cy={50} r={3} fill="#fff" /><Circle cx={91} cy={44} r={3} fill="#fff" />
          <Circle cx={97} cy={44} r={3.2} fill="#F5B83D" />
        </G>
      )}
      {scarf && (
        <G>
          <Path d="M86 100 Q104 112 122 100 L120 110 Q104 122 88 110 Z" fill={c.primary} />
          <Path d="M112 108 L120 126 L110 124 Z" fill={c.primary} />
        </G>
      )}
      {/* joey */}
      <G rotation={-18} origin="88, 106"><Ellipse cx={88} cy={106} rx={4.3} ry={10} fill="#E3B07C" /></G>
      <G rotation={18} origin="108, 106"><Ellipse cx={108} cy={106} rx={4.3} ry={10} fill="#E3B07C" /></G>
      <Circle cx={98} cy={124} r={15} fill="#E3B07C" />
      <Circle cx={92.5} cy={122} r={2.2} fill="#2B1D14" />
      <Circle cx={103.5} cy={122} r={2.2} fill="#2B1D14" />
      <Ellipse cx={98} cy={127.5} rx={2.6} ry={1.9} fill="#6B4A36" />
      <Ellipse cx={89} cy={127} rx={3} ry={2} fill="#EDA489" opacity={0.55} />
      <Ellipse cx={107} cy={127} rx={3} ry={2} fill="#EDA489" opacity={0.55} />
      {/* pouch */}
      <Path d="M68 136 Q98 124 128 136 L124 168 Q98 186 72 168 Z" fill="#F3DDBF" stroke="#B87A45" strokeWidth={2.4} strokeLinejoin="round" />
      <Path d="M74 140 Q98 130 122 140" stroke="#E6C79B" strokeWidth={2} fill="none" strokeLinecap="round" />
      <G rotation={-24} origin="124, 116"><Ellipse cx={124} cy={116} rx={7} ry={15} fill="#C58650" /></G>
    </Svg>
  );
}
