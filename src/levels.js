import { Track } from './track.js';
import { GRAVITY } from './bikes.js';
import * as D from './drawn.js';
import { HAZARDS } from './hazards.js';

export const WORLDS = [
  { id: 'canyon', name: 'Canyon' },
  { id: 'dschungel', name: 'Dschungel' },
  { id: 'antarktis', name: 'Antarktis' },
  { id: 'hoehle', name: 'Höhle' },
  { id: 'all', name: 'Weltall', gravity: 0.6 },
  { id: 'zimmer', name: 'Kinderzimmer' },
  { id: 'kueche', name: 'Küche' },
  { id: 'nacht', name: 'Licht aus' },
  { id: 'neon', name: 'Neonstadt' },
  { id: 'jahrmarkt', name: 'Jahrmarkt' },
  { id: 'wasser', name: 'Unterwasser', gravity: 0.78 },
  { id: 'wolken', name: 'Wolken' },
  { id: 'spuk', name: 'Spukschloss' },
  { id: 'zucker', name: 'Zuckerland' },
  { id: 'bau', name: 'Baustelle' },
  { id: 'suedsee', name: 'Südsee' },
  { id: 'block', name: 'Zeichenblock' },
  { id: 'flipper', name: 'Flipper' },
  { id: 'tafel', name: 'Schultafel' },
];

const T = h => new Track(h);

// rev: the shape changed, so old times no longer count (store.js). Five tracks per world; new worlds only at the end, own tracks remember their number. Heights are metres in toy scale, one bike is about two long.
export const LEVELS = [
  { world: 0, name: 'Anrollen', build: () => T(4).straight(10).waves(3, 9, 1).slope(2.4, 20).straight(5)
      .kick(12, 7).gap(3.5, -1).straight(10).waves(2, 9, 0.9).slope(-3, 20).straight(7).slope(2, 16).straight(5)
      .kick(12, 7).gap(4, -1).straight(9).waves(2, 10, 1.3).straight(3).finish() },
  { world: 0, name: 'Erster Looping', rev: 1, build: () => T(5).straight(12).slope(-2.4, 25).straight(5).loop(2.7).straight(9)
      .waves(3, 6, 0.9).slope(3, 28).straight(3).slope(-3, 28).straight(4).waves(2, 8, 1.8).straight(8)
      .kick(22, 7).gap(7, 0).straight(9).crest(36, 2).straight(8).finish() },
  { world: 0, name: 'Serpentinen', rev: 1, build: () => T(4).straight(9).slope(2.6, 24).straight(3).slope(-2, 24).straight(3).slope(3.6, 32).straight(4).slope(-3.4, 32).straight(4)
      .kick(22, 7).gap(7, 0.4).straight(8).waves(2, 9, 2).straight(3).zigzag(38, 2).straight(7).slope(3, 34).straight(2.5).to(-26, 6).straight(3).to(0, 7).straight(7).finish() },
  { world: 0, name: 'Weitsprung', build: () => T(7).straight(10).slope(-4, 32, 6).straight(3).kick(30, 7).gap(10, 0.5).straight(4).slope(-1.6, 24)
      .straight(6).boost(3).kick(26, 8).gap(16, -0.6, -14).straight(3).to(0, 8).straight(8).waves(2, 7, 1).straight(5)
      .kick(28, 7).gap(9, 0.6).straight(7).boost(3).kick(32, 9).gap(21, -1, -18).straight(4).to(0, 8).straight(6).finish() },
  { world: 0, name: 'Doppelt', rev: 1, build: () => T(11.5).straight(9).slope(-4.5, 34, 6).straight(3).hops(20, 4.2).straight(8).pit(38, 6, 2, 6.5).straight(7)
      .kick(28, 7).gap(8, 0.6).straight(8).slope(3, 30).straight(3).to(-30, 5).straight(5).to(0, 7).straight(3).hops(24, 5).straight(9).waves(3, 5, 1).straight(6)
      .kick(24, 7).gap(7, 0).straight(8).finish() },
  { world: 1, name: 'Lichtung', build: () => T(4).straight(9).waves(3, 10, 1.8).straight(4).slope(2.4, 22, 8).straight(4).waves(2, 12, 2.6).straight(3)
      .kick(20, 8).gap(6, -0.4).straight(8).slope(-2, 18, 8).waves(3, 7, 1.1).straight(5).finish() },
  { world: 1, name: 'Wurzelpfad', build: () => T(5).straight(9).waves(6, 3.6, 0.45).straight(4).slope(2.6, 30, 6).straight(3).to(-24, 7).straight(3).to(0, 8).straight(3).waves(4, 4.4, 0.8).straight(4)
      .kick(24, 7).gap(7.5, 0).straight(8).waves(2, 9, 2.2).slope(2, 26).straight(6).finish() },
  { world: 1, name: 'Flusssprung', build: () => T(4).straight(11).kick(20, 7).gap(7, 0).straight(9).kick(24, 7).gap(8.5, 0.2).straight(9).slope(3, 30, 6).straight(4).to(-30, 7).straight(4).to(22, 8).straight(0.4)
      .gap(9.5, 0, -10).straight(3).to(0, 8).straight(8).kick(26, 7).gap(9, 0).straight(8).finish() },
  { world: 1, name: 'Steilhang', build: () => T(4).straight(11).slope(4.6, 44, 6).straight(4).slope(3.6, 50, 5).straight(5).to(-42, 6).straight(5).to(0, 8).straight(3).slope(4, 46, 6).straight(5)
      .kick(14, 8).gap(8, -3, -22).straight(4).to(0, 8).straight(5).waves(2, 8, 1.8).straight(4).finish() },
  { world: 1, name: 'Wasserfall', rev: 1, build: () => T(19).straight(9).to(-40, 7).straight(6).to(24, 9).straight(0.5).gap(11, 0.4, -14).straight(3).to(0, 8).straight(6).slope(4, 42, 6).straight(3).to(-48, 6).straight(5).to(0, 7).straight(3)
      .pit(42, 7, 3, 7.5).straight(8).kick(30, 7).gap(10, 0.4, -10).straight(3).to(0, 8).waves(2, 9, 2.2).straight(5).finish() },
  { world: 2, name: 'Eisschollen', build: () => T(5).straight(11).gap(2.6, -0.3).straight(6).gap(2.8, -0.3).straight(6).gap(3, 0).straight(8).waves(2, 9, 1.6).straight(3).kick(20, 7).gap(6.5, 0).straight(7).gap(3, -0.4).straight(5).gap(3.2, -0.4).straight(8).finish() },
  { world: 2, name: 'Gletscher', rev: 1, build: () => T(14).straight(10).ice(t => t.to(-24, 9).straight(9).to(0, 10).straight(8).to(-28, 9).straight(6).to(18, 10)).straight(1).gap(8, -0.4, -12).straight(3).to(0, 9).straight(9).ice(t => t.waves(3, 9, 1.2)).straight(4).slope(2.4, 26).straight(5).ice(t => t.slope(-3, 22, 8).straight(10)).straight(6).finish() },
  { world: 2, name: 'Eisbogen', rev: 1, build: () => T(13).straight(9).slope(-4, 32, 7).straight(3).pit(44, 8, 3, 8).straight(9).waves(2, 10, 2.4).straight(4).crest(42, 3).straight(8).kick(26, 7).gap(9, 0.3).straight(8).finish() },
  { world: 2, name: 'Eisbahn', rev: 1, build: () => T(9).straight(12).ice(t => t.straight(14).land(16, s => -1.6 * Math.sin(Math.PI * s) ** 2).straight(6).slope(-2.6, 20, 9).straight(9)).kick(20, 8).gap(7.5, 0.2).ice(t => t.straight(16).waves(3, 11, 1.7).straight(5)).boost(4).ice(t => t.slope(2.2, 16, 9).straight(9)).gap(3.4, -0.8).ice(t => t.straight(10).to(-26, 9).straight(4).to(0, 9).straight(8)).kick(24, 8).gap(9, 0, -10).straight(3).to(0, 9).ice(t => t.straight(14)).straight(6).finish() },
  { world: 2, name: 'Packeis', rev: 1, build: () => T(5).straight(10).slope(3, 38, 5).straight(3).gap(3.4, -1).ice(t => t.straight(6)).gap(3.6, -1).straight(9).kick(28, 7).gap(10, 0.8).straight(9).stones(3, 3.6, 2.9).straight(8).kick(18, 7, 0.2).gap(6, 0.4).ice(t => t.straight(9)).straight(4).kick(18, 7, 0.2).gap(6, 0.4).straight(8).ice(t => t.slope(-3, 30, 6).straight(5)).gap(3.4, -0.8).straight(4).gap(3.4, -0.8).straight(12).finish() },
  { world: 3, name: 'Einstieg', rev: 1, build: () => T(11.5).straight(9).slope(-3, 28, 7).straight(4).slope(-3, 32, 7).straight(4).waves(2, 8, 1.4).straight(3).kick(20, 7).gap(7, -0.4).straight(8).pit(34, 6, 2, 5.5).straight(8).finish() },
  { world: 3, name: 'Tropfstein', build: () => T(5).straight(10).waves(3, 5, 0.9).straight(4).slope(2.6, 36, 5).straight(3).slope(-3, 38, 6).straight(4).kick(24, 7).gap(8.5, 0).straight(7).waves(5, 3, 0.4).straight(4).slope(2, 30).straight(3).gap(3.4, -1).straight(7).finish() },
  { world: 3, name: 'Lorenbahn', rev: 1, build: () => T(13).straight(8).to(-38, 7).straight(5).to(0, 7).straight(3).to(28, 7).straight(2).to(-34, 7).straight(5).to(0, 7).straight(3).zigzag(30, 2, 6).straight(8).to(26, 7).straight(2).to(-30, 7).straight(4).to(0, 7).straight(4).kick(24, 7).gap(8, 0).straight(8).finish() },
  { world: 3, name: 'Lavasee', build: () => T(6).straight(11).kick(24, 7).gap(9, 0.4).straight(8).kick(26, 7).gap(10, 0.4).straight(8).boost(3).kick(30, 8).gap(20, 0.6, -16).straight(3).to(0, 8).straight(8).kick(22, 7).gap(7, 0.6).straight(4).gap(3.4, -1).straight(8).finish() },
  { world: 3, name: 'Kristallgrotte', rev: 1, build: () => T(15).straight(8).slope(-5, 38, 7).straight(3).pit(46, 7, 4, 8.5).straight(8).slope(3.4, 44, 5).straight(4).to(-40, 6).straight(4).to(0, 7).straight(3).hops(22, 4.6, 3).straight(8).kick(28, 7).gap(10, 0.6).straight(8).seesaw(6).straight(6).stones(3, 3.6, 2.8).straight(7).finish() },
  { world: 4, name: 'Mondspaziergang', build: () => T(4).straight(11).waves(2, 11, 1.4).straight(10).kick(18, 8).gap(11, 0.4).straight(9).kick(20, 8).gap(13, 0.4).straight(9).slope(3, 30, 6).straight(4).slope(-3, 26, 7).straight(6).finish() },
  { world: 4, name: 'Schwerelos', rev: 1, build: () => T(8.5).straight(11).kick(28, 8).gap(20, 1, -12).straight(4).to(0, 9).straight(9).pit(40, 9, 4, 13).straight(9).kick(32, 8).gap(22, 1.4, -14).straight(4).to(0, 9).straight(8).finish() },
  { world: 4, name: 'Asteroiden', build: () => T(6).straight(11).kick(14, 8, 0.2).gap(9, 0.6).straight(6).kick(14, 8, 0.2).gap(9, 0.6).straight(6).kick(16, 8, 0.2).gap(8, 0.4).straight(6).gap(5, -1.6).straight(6).gap(5, -1.6).straight(9)
      .kick(24, 8).gap(16, 1, -8).straight(4).to(0, 9).straight(8).finish() },
  { world: 4, name: 'Umlaufbahn', rev: 1, build: () => T(16.5).straight(9).slope(-4, 30, 7).boost(3).loop(6).straight(15).kick(16, 9).gap(13, -6, -34).straight(5).to(0, 10).straight(9).kick(30, 8).gap(21, 1, -14).straight(4).to(0, 9).straight(6).hops(22, 9, 2, 11).straight(8).finish() },
  { world: 4, name: 'Raketenstart', rev: 1, build: () => T(5).straight(9).boost(3).to(70, 8).straight(6).to(0, 5).straight(6).to(-50, 6).straight(6).to(0, 8).boost(3).kick(38, 9).gap(38, 1, -24).straight(6).to(0, 9).straight(8)
      .crest(50, 5).straight(8).finish() },
  { world: 5, name: 'Bauklötze', rev: 1, build: () => T(3.5).straight(10).bricks(1, 3).straight(6).slope(2.5, 25).straight(4).bricks(2, 3).straight(6)
      .kick(24, 7).gap(6, -0.5).straight(9).bricks(1, 5).slope(-2.5, 20).straight(3).waves(2, 8, 1.4).bricks(2, 3).straight(9)
      .kick(24, 7).gap(6.5, 0).straight(8).hops(18, 3.6).straight(7).bricks(4, 2).straight(6).bricks(1, 6, 0.6).straight(3).finish() },
  { world: 5, name: 'Kugelbahn', rev: 1, build: () => T(15).straight(9).to(-30, 6).straight(4).to(0, 6).straight(3).to(-30, 6).straight(4).to(0, 6).straight(3).pit(36, 6, 2, 6).straight(8).to(-26, 6).straight(5).to(0, 6).straight(3)
      .slope(1.6, 42, 3).straight(2.6).slope(1.6, 42, 3).straight(2.6).slope(1.6, 42, 3).straight(7).kick(20, 7).gap(6, -0.4).straight(8).bricks(2, 4).straight(4).finish() },
  { world: 5, name: 'Regalbretter', build: () => T(6).straight(10).gap(3, -0.6).straight(5).gap(3.2, -0.8).straight(7).slope(3, 34, 5).straight(4).gap(3.4, -1).straight(5).gap(3.6, -1).straight(7).kick(22, 7).gap(7, 1).straight(7)
      .seesaw(6).straight(6).gap(3.4, -1).straight(5).gap(3.6, -1.2).straight(8).finish() },
  { world: 5, name: 'Turmbau', rev: 1, build: () => T(4).straight(11).bricks(1, 6).straight(7).slope(3, 36, 5).straight(3).slope(3, 40, 5).straight(5).kick(16, 7).gap(6, -1.6).straight(8).bricks(2, 4).straight(8)
      .stones(3, 3.8, 2.8).straight(8).bricks(3, 3).straight(6).finish() },
  { world: 5, name: 'Purzelbaum', rev: 1, build: () => T(12).straight(8).slope(-4.6, 36, 6).straight(3).pit(40, 6, 3, 7).straight(8).slope(2.6, 34).straight(3).slope(-3, 36).straight(3).hops(24, 5).straight(8).kick(26, 7).gap(8.5, 0.4).straight(6)
      .boost(3).crest(56, 4).straight(9).waves(4, 4.2, 0.9).straight(7).finish() },
  { world: 6, name: 'Wippe', build: () => T(4).straight(11).seesaw(7).straight(8).waves(2, 6, 1.2).straight(4).seesaw(6).straight(6)
      .kick(24, 7).gap(6, 0).straight(7).slope(2.6, 30).straight(4).seesaw(8).straight(6).slope(-2.6, 26).straight(4)
      .seesaw(5).straight(3).seesaw(5).straight(7).kick(24, 7).gap(7, 0.2).straight(8).finish() },
  { world: 6, name: 'Treppe', rev: 1, build: () => T(3).straight(10).slope(1.6, 35, 3).straight(3).slope(1.6, 38, 3).straight(3).slope(1.8, 42, 3).straight(4)
      .kick(12, 8).gap(5, -2).straight(6).gap(3.2, -1.2).straight(6).slope(3.4, 45, 4).straight(4).to(-38, 4).straight(4).to(0, 6).straight(6).hops(20, 4.2).straight(8)
      .slope(2.2, 48, 3).straight(2.5).slope(2.2, 50, 3).straight(4).gap(3.4, -1.3).straight(4).gap(3.6, -1.4).straight(4).gap(3.8, -1.5).straight(8).finish() },
  { world: 6, name: 'Waschbrett', rev: 1, build: () => T(5).straight(9).waves(9, 2.6, 0.32).straight(4).slope(2.8, 32).straight(2).kick(20, 6).gap(6, 0.2).straight(5)
      .waves(6, 3.2, 0.45).straight(3).boost(3).pit(42, 6, 3, 7.5).straight(7).waves(5, 4.4, 1.1).straight(5)
      .kick(26, 7).gap(8, 0).straight(5).waves(8, 2.2, 0.3).straight(3).slope(-3, 40, 5).straight(3).stones(4, 3.4, 2.7, -0.3).straight(6).finish() },
  { world: 6, name: 'Schanze', build: () => T(11).straight(8).slope(-6.5, 40, 7).straight(2).kick(40, 8).gap(10, 1.6).straight(9)
      .to(-36, 6).straight(5).to(30, 8).straight(0.4).gap(11, 0.8, -18).straight(4).to(0, 9).straight(7).bricks(2, 4)
      .slope(3, 26, 5).straight(3).to(-30, 6).straight(5).to(0, 7).straight(4).kick(24, 7).gap(8, -0.6).straight(8).finish() },
  { world: 6, name: 'Drei Gänge', rev: 1, build: () => T(15.5).straight(8).slope(-5.6, 36, 6).straight(3).pit(46, 7, 4, 8.5).straight(9).hops(21, 5, 2, 11).straight(8.5).stones(3, 3.2, 3).straight(6)
      .slope(2, 25).kick(26, 6).gap(6.5, 0).straight(6).seesaw(7).straight(6).slope(3, 34).straight(3).slope(-4, 38, 6).straight(3).crest(58, 5).straight(9)
      .kick(28, 7).gap(9, 0).straight(8).finish() },
  { world: 7, name: 'Nachtflug', rev: 1, build: () => T(8).straight(10).slope(-4, 30, 6).boost(3).kick(34, 9).gap(15, 0.6, -20).straight(4).to(0, 8).straight(8)
      .boost(3).kick(30, 8).gap(17, 0.4, -16).straight(3).to(0, 8).straight(7).crest(48, 4).straight(6)
      .boost(3).kick(36, 9).gap(18, 0, -24).straight(5).to(0, 9).straight(7).finish() },
  { world: 7, name: 'Inseln', rev: 1, build: () => T(5).straight(10).kick(16, 7).gap(5, 0.4).straight(5).kick(18, 7, 0.2).gap(5.5, 0.5).straight(4.5).kick(18, 7, 0.2).gap(5.5, 0.4).straight(4.5)
      .kick(20, 7, 0.2).gap(6, 0.5).straight(4).gap(3.4, -1.6).straight(5).gap(3.4, -1.4).straight(8).waves(4, 5, 1.2).straight(6)
      .kick(22, 7).gap(7, 0.5).straight(3.4).gap(4, -1).straight(3.4).gap(4, -1).straight(3.4).gap(4, -1).straight(7).kick(24, 7).gap(7, 0).straight(7).finish() },
  { world: 7, name: 'Steilwand', rev: 1, build: () => T(4).straight(8).boost(3).to(62, 6).straight(3.4).to(0, 4).straight(4).to(-55, 4).straight(4).to(0, 6).straight(3).boost(3)
      .to(66, 6).straight(5).to(0, 4).straight(5).kick(10, 8).gap(8, -4.5, -28).straight(4).to(0, 8).straight(7)
      .boost(3).to(74, 6).straight(5).to(0, 4).straight(4).to(-62, 4).straight(6).to(0, 7).straight(3).pit(44, 7, 3, 8).straight(7).finish() },
  { world: 7, name: 'Achterbahn', rev: 1, build: () => T(23.5).straight(8).to(-48, 6).straight(5).to(0, 8).straight(3).loop(4.2).straight(9).to(30, 7).straight(3).to(-30, 7).straight(3).to(0, 7)
      .straight(3).zigzag(40, 2).straight(7).kick(30, 7).gap(10, 0.6, -14).straight(3).to(0, 8).waves(3, 7, 1.6).hops(22, 4.8).straight(8)
      .slope(4, 48, 5).straight(3).to(-50, 5).straight(4).to(0, 7).straight(3).pit(52, 7, 5, 10).straight(10).waves(3, 6, 1.6).straight(7).finish() },
  { world: 7, name: 'Finale', rev: 1, build: () => T(15.5).straight(8).slope(-5, 38, 7).boost(3).pit(48, 7, 4, 9).straight(7).kick(34, 8).gap(11, 0.6, -14).straight(3).to(0, 8).straight(5).seesaw(7).straight(5)
      .bricks(2, 5).slope(3, 45, 4).straight(3).kick(20, 6).gap(5, -1).straight(7).gap(3.2, -1.2).straight(7).boost(3).hops(21, 5.6, 2, 11).straight(7)
      .boost(3).kick(32, 8).gap(20, 0, -18).straight(4).to(0, 8).straight(6).bricks(3, 4).slope(-3, 40, 5).straight(3).stones(4, 3.2, 3).straight(9).crest(60, 5).straight(7).finish() },
  { world: 8, name: 'Dächer', build: () => T(9).straight(11).gap(3.6, -0.8).straight(9).kick(18, 7).gap(7, 0.4).straight(9).gap(4.2, -1.6).straight(9).slope(3, 34).straight(4)
      .kick(24, 7).gap(9, 0.2).straight(9).gap(3.4, -1).straight(5).gap(3.4, -1).straight(8).kick(26, 7).gap(10, -1.4, -12).straight(3).to(0, 8).straight(7).finish() },
  { world: 8, name: 'Hochhaus', rev: 1, build: () => T(4).straight(9).boost(3).to(66, 7).straight(7).to(0, 5).straight(7).spring(10.5).straight(1).gap(9, 3.6).straight(14)
      .kick(10, 8).gap(9, -7, -36).straight(5).to(0, 9).straight(7).pit(44, 7, 3, 8).straight(9).kick(24, 7).gap(8, 0).straight(8).finish() },
  { world: 8, name: 'Unterführung', rev: 1, build: () => T(14.5).straight(8).to(-52, 6).straight(6).to(0, 7).straight(3).to(42, 7).straight(4).to(-46, 6).straight(5).to(0, 7).boost(3).crest(62, 6).straight(10)
      .to(32, 6).to(-32, 6).to(32, 6).to(-32, 6).to(0, 7).straight(5).hops(22, 4.6).straight(9).kick(26, 7).gap(9, 0.4).straight(8).finish() },
  { world: 8, name: 'Leuchtreklame', rev: 1, build: () => T(10).straight(11).spring(9).straight(1).gap(7, 2.2).straight(12).spring(9).straight(1).gap(7, 2.2).straight(12).stones(4, 3.6, 2.9).straight(9)
      .kick(28, 7).gap(11, -2.4, -20).straight(3).to(0, 8).straight(6).boost(3).pit(46, 7, 4, 9).straight(10).spring(11).straight(1).gap(11, 2).straight(14).finish() },
  { world: 8, name: 'Stadtautobahn', rev: 1, build: () => T(12).straight(8).boost(4).kick(24, 9).gap(20, 1, -14).straight(4).to(0, 9).straight(14).hops(24, 5.4, 2, 9).straight(10).pit(48, 7, 4, 10).straight(8)
      .boost(4).kick(34, 9).gap(25, 0, -26).straight(9).to(0, 10).straight(6).boost(3).crest(64, 7).straight(12).kick(28, 8).gap(10, 0.4).straight(8).finish() },
  { world: 9, name: 'Trampolin', build: () => T(4).straight(11).spring(8).straight(1).gap(5, 1.6).straight(13).spring(9.5).straight(1).gap(8, 2.4).straight(13).slope(-2.6, 24).straight(6)
      .spring(10).straight(1).gap(11, 1.2).straight(14).waves(2, 9, 1.6).straight(5).finish() },
  { world: 9, name: 'Wilde Maus', rev: 1, build: () => T(15).straight(8).to(-42, 4).straight(4).to(0, 4).straight(4).to(-42, 4).straight(4).to(0, 4).straight(3).to(36, 5).straight(2).to(-42, 5).straight(4).to(0, 6).straight(3)
      .hops(22, 4.6).straight(8).to(34, 5).to(-34, 5).to(34, 5).to(-34, 5).to(0, 6).straight(4).kick(22, 7).gap(7, 0).straight(8).waves(5, 3.4, 0.5).straight(7).finish() },
  { world: 9, name: 'Riesenrad', rev: 1, build: () => T(20.5).straight(8).slope(-5, 36, 7).boost(5).loop(7.5).straight(18).kick(26, 7).gap(9, 0.4).straight(8).stones(3, 3.6, 3).straight(8).slope(-3, 34).boost(5).pit(50, 8, 5, 10).straight(14).finish() },
  { world: 9, name: 'Hau den Lukas', rev: 1, build: () => T(10).straight(12).spring(14).straight(1).gap(9, 6.4).straight(16).kick(8, 8).gap(9, -6, -34).straight(5).to(0, 9).straight(8)
      .spring(12).straight(1).gap(10, 4).straight(16).crest(48, 4).straight(9).kick(10, 8).gap(8, -4.6, -30).straight(4).to(0, 8).straight(8).finish() },
  { world: 9, name: 'Überschlag', rev: 1, build: () => T(27.5).straight(8).slope(-5, 38, 6).straight(3).kick(42, 6).gap(9, -1.5, -34).straight(4).to(0, 8).straight(9).kick(46, 6).gap(9, -2, -38).straight(4).to(0, 8).straight(8.5).hops(26, 5.4).straight(8).spring(12).straight(1).gap(12, 3).straight(15)
      .boost(4).kick(36, 9).gap(21, -2, -26).straight(8).to(0, 9).straight(6).pit(54, 8, 5, 11).straight(12).stones(3, 3.2, 3).straight(8).finish() },
  { world: 10, name: 'Korallen', build: () => T(5).straight(10).waves(3, 11, 2.2).straight(5).kick(20, 8).gap(9, 0.4).straight(9).waves(2, 14, 3.4).straight(4).slope(3, 32, 6).straight(4)
      .kick(22, 8).gap(10, 0).straight(9).waves(3, 7, 1.2).straight(5).finish() },
  { world: 10, name: 'Wrack', rev: 1, build: () => T(10.5).straight(11).seesaw(8).straight(8).bricks(2, 4).straight(6).kick(24, 8).gap(10, 0.6).straight(9).slope(-3, 30, 7).straight(4).seesaw(7).straight(7)
      .bricks(1, 6).straight(7).pit(42, 8, 3, 9).straight(9).gap(5, -1.6).straight(7).gap(5, -1.6).straight(9).finish() },
  { world: 10, name: 'Strudel', rev: 1, build: () => T(17.5).straight(8).slope(-4.4, 32, 7).straight(3).pit(50, 9, 5, 12).straight(11).pit(44, 8, 4, 10).straight(10).hops(24, 6.4).straight(9).waves(3, 8, 2.2).straight(8)
      .kick(28, 8).gap(13, 0.8, -8).straight(4).to(0, 8).straight(8).finish() },
  { world: 10, name: 'Tiefer Graben', rev: 1, build: () => T(18).straight(8).to(-58, 7).straight(9).to(0, 9).straight(4).boost(3).to(54, 8).straight(5).to(0, 6).straight(5).kick(20, 8).gap(12, -5, -36).straight(6).to(0, 9).straight(6)
      .crest(52, 5).straight(10).kick(26, 8).gap(12, 0.8).straight(9).finish() },
  { world: 10, name: 'Auftauchen', rev: 1, build: () => T(4).straight(10).spring(9).straight(1).gap(9, 2.4).straight(14).boost(3).to(68, 7).straight(6).to(0, 6).straight(7).spring(10).straight(1).gap(10, 3).straight(16)
      .hops(20, 8.5, 2, 15).straight(9).boost(3).kick(36, 9).gap(28, 1, -26).straight(10).to(0, 10).straight(8).finish() },
  { world: 11, name: 'Ballonfahrt', build: () => T(6).straight(11).spring(8).straight(1).gap(6, 1.6).straight(12).gap(4, -1.2).straight(9).spring(8.5).straight(1).gap(7, 1.6).straight(12).gap(4, -1.2).straight(8)
      .kick(22, 7).gap(8, 0).straight(9).waves(2, 9, 1.8).straight(5).finish() },
  { world: 11, name: 'Himmelsleiter', rev: 1, build: () => T(15.5).straight(11).spring(9.5).straight(1).gap(6, 3).straight(12).spring(9.5).straight(1).gap(6, 3).straight(12).spring(9.5).straight(1).gap(6, 3).straight(12)
      .to(-56, 6).straight(9).to(0, 9).straight(5).pit(46, 8, 4, 9).straight(10).kick(26, 7).gap(9, 0.4).straight(8).finish() },
  { world: 11, name: 'Luftlöcher', rev: 1, build: () => T(8).straight(11).kick(16, 7).gap(5.6, 0.4).straight(5).gap(4, -1.2).straight(5).kick(18, 7, 0.2).gap(6, 0.5).straight(5).gap(4, -1.2).straight(6).kick(24, 7).gap(9, 0.4).straight(5)
      .gap(4.2, -1.4).straight(6).kick(20, 7, 0.2).gap(7, 0.6).straight(8).stones(4, 3.6, 2.9).straight(8).kick(24, 7).gap(8, 0).straight(4.5).gap(4, -1.2).straight(8).finish() },
  { world: 11, name: 'Freier Fall', rev: 1, build: () => T(31).straight(10).kick(6, 8).gap(9, -7, -40).straight(6).to(0, 10).straight(7).kick(20, 8).gap(12, -6, -38).straight(6).to(0, 10).straight(7).hops(26, 6).straight(10)
      .boost(3).to(60, 7).straight(5).to(0, 6).straight(6).kick(14, 8).gap(11, -8, -42).straight(6).to(0, 10).straight(8).finish() },
  { world: 11, name: 'Regenbogen', rev: 1, build: () => T(17.5).straight(9).boost(3).to(48, 9).to(-48, 9).straight(3).to(0, 8).straight(4).waves(3, 7, 1.7).straight(9).boost(4).kick(38, 9).gap(24, 0.4, -28).straight(9).to(0, 10).straight(7)
      .spring(12).straight(1).gap(12, 3.4).straight(15).boost(3).pit(52, 9, 6, 11).straight(13).crest(54, 4).straight(8).kick(30, 7).gap(10, -1.6, -16).straight(4).to(0, 8).straight(7).finish() },
  // ceilings, darkness, drops you cannot see the end of
  { world: 12, name: 'Friedhof', build: () => T(5).straight(11).waves(3, 8, 1.4).straight(4).dark(t => t.straight(3).waves(5, 4.4, 0.7).straight(3).slope(2.6, 28, 6).straight(3).waves(2, 10, 2)).straight(5)
    .kick(22, 7).gap(8, 0).straight(9).finish() },
  { world: 12, name: 'Krypta', rev: 1, build: () => T(10).straight(10).slope(-3.4, 32, 6).straight(3).cave(t => t.straight(4).waves(3, 8, 1.5).straight(2).slope(2.4, 30, 6).straight(3).waves(5, 3.4, 0.5).straight(4), 4.2, 0.6, 11).straight(6)
    .crest(50, 4).straight(9).finish() },
  { world: 12, name: 'Falltür', rev: 1, build: () => T(32).straight(11).gap(5, -5.6, -38).straight(6).to(0, 10).straight(9).kick(8, 8).gap(6, -6.4, -38).straight(6).to(0, 10).straight(7).pit(44, 7, 3, 8).straight(9).gap(4, -2).straight(8).finish() },
  { world: 12, name: 'Geisterstunde', rev: 1, build: () => T(13).straight(9).dark(t => t.straight(3).to(-40, 6).straight(4).to(0, 8).straight(3).to(32, 6).to(-32, 6).to(32, 6).to(-32, 6).to(0, 7).straight(4).zigzag(36, 2).straight(8).slope(3, 40, 5).straight(4)).straight(3)
    .kick(26, 7).gap(9, -1).straight(9).finish() },
  { world: 12, name: 'Burgturm', rev: 1, build: () => T(5).straight(9).boost(3).to(64, 6).straight(5).to(0, 5).straight(8).spring(11).straight(1).gap(8, 3.6).straight(14).gap(5, -9, -40).straight(6).to(0, 10).straight(6)
    .cave(t => t.straight(4).waves(4, 6, 1.1).straight(4), 3.9, 0.7, 5).straight(7).boost(3).hops(21, 5.8, 2, 11).straight(10).finish() },
  // soft hills, bouncing, many loops
  { world: 13, name: 'Zuckerhügel', build: () => T(5).straight(10).waves(2, 12, 2.6).straight(3).waves(3, 7, 1.3).straight(4).slope(2.4, 26, 7).straight(4).waves(2, 14, 3.4).straight(5).kick(20, 7).gap(7, 0).straight(9).finish() },
  { world: 13, name: 'Kaugummi', build: () => T(5).straight(11).spring(9).straight(1).gap(6.5, 2).straight(12).spring(9.5).straight(1).gap(7, 2.4).straight(15).waves(2, 8, 1.2).straight(6).spring(9).straight(1).gap(6.5, 2).straight(14)
    .to(-40, 7).straight(6).to(0, 9).straight(8).finish() },
  { world: 13, name: 'Lakritzrollen', rev: 1, build: () => T(15).straight(8).slope(-5, 36, 7).boost(3).pit(46, 7, 4, 9).straight(9.5).hops(21, 5, 2, 11).straight(9).waves(4, 6, 1.7).straight(8).boost(2).stones(4, 3.4, 3).straight(9).crest(58, 5).straight(11).finish() },
  { world: 13, name: 'Sahnehaube', build: () => T(6).straight(9).boost(3).to(40, 8).straight(2).to(-40, 8).straight(2).to(0, 8).straight(3).boost(2).to(44, 8).straight(3).to(-44, 8).straight(3).to(0, 8).straight(4).kick(30, 8).gap(13, 0, -18).straight(4).to(0, 9).straight(8)
    .waves(5, 5, 0.9).straight(5).finish() },
  { world: 13, name: 'Naschkatze', rev: 1, build: () => T(12.5).straight(10).kick(20, 7).gap(5.4, -0.4).straight(8).kick(20, 7).gap(5.8, -0.4).straight(8).spring(10).straight(1).gap(7.5, 2.8).straight(13).pit(44, 7, 3, 8).straight(8).to(-46, 7).straight(6).to(0, 9).boost(4)
    .kick(32, 9).gap(16, 0.5, -24).straight(8).to(0, 10).straight(9).finish() },
  // planks, bumps, stairs, far jumps
  { world: 14, name: 'Bretterweg', build: () => T(7).straight(11).gap(2.8, -0.4).straight(7).gap(3, -0.6).straight(7).slope(2.4, 28, 6).straight(4).gap(3.2, -0.8).straight(6).gap(3.2, -0.8).straight(8).kick(20, 7).gap(7, 0).straight(9).finish() },
  { world: 14, name: 'Rüttelplatte', build: () => T(5).straight(10).waves(8, 2.8, 0.36).straight(3).land(30, s => 3.2 * Math.sin(Math.PI * s) ** 2 + 0.16 * (1 - Math.cos(s * Math.PI * 20))).straight(3).waves(6, 3.6, 0.55).straight(4).land(26, s => 2.6 * Math.sin(Math.PI * s) ** 2 + 0.14 * (1 - Math.cos(s * Math.PI * 18)))
    .straight(4).kick(22, 7).gap(8, 0).straight(9).finish() },
  { world: 14, name: 'Rohbau', build: () => T(6).straight(10).slope(1.8, 40, 3).straight(3.4).slope(1.8, 42, 3).straight(3.4).slope(2, 44, 3).straight(5).bricks(2, 4).straight(6).straight(4).kick(22, 7).way(t => t.gap(5.4, -0.2).straight(6).boost(3).straight(16)).gap(0.7, -3.9, -32).straight(1.5).to(0, 7).straight(4).seesaw(7).straight(6).waves(3, 3.6, 0.5).to(-24, 8).straight(4).to(0, 9).straight(12).bricks(1, 5).straight(6).kick(22, 7).gap(7, 0).straight(9).finish() },
  { world: 14, name: 'Kranflug', build: () => T(10).straight(8).boost(5).kick(34, 9).gap(20, 0, -26).straight(9).to(0, 11).straight(10).boost(4).kick(30, 9).gap(20, -1, -22).straight(10).to(0, 11).straight(12).finish() },
  { world: 14, name: 'Abriss', rev: 1, build: () => T(16).straight(9).to(-54, 7).straight(6).to(0, 9).straight(3).bricks(2, 5).straight(6).cave(t => t.straight(4).slope(2.2, 32, 5).straight(3).slope(-2.2, 32, 5).straight(3).waves(5, 3.4, 0.5).straight(4), 4, 0.8, 3).straight(5)
    .boost(4).kick(30, 8).gap(15, 0, -20).straight(5).to(0, 9).straight(7).boost(3).crest(60, 5).straight(10).finish() },
  // the way round the island, the last one very long
  { world: 15, name: 'Strand', build: () => T(4).straight(10).waves(2, 10, 1.6).straight(4).kick(18, 7).gap(6, 0).straight(9).waves(4, 5, 0.9).straight(4).slope(2.6, 28, 6).straight(3).slope(-2.6, 28, 6).straight(4).waves(2, 12, 2.6).straight(6).finish() },
  { world: 15, name: 'Felsgrotte', build: () => T(11).straight(9).to(-36, 6).straight(4).to(0, 8).straight(2).cave(t => t.dark(q => q.straight(5).waves(2, 9, 1.8).straight(3).slope(2.4, 34, 5).straight(3).waves(4, 4.6, 0.8).straight(3).slope(-2.4, 30, 6).straight(5)), 4.1, 0.7, 21).straight(5)
    .kick(24, 7).gap(8, 0).straight(9).finish() },
  { world: 15, name: 'Klippensprung', build: () => T(29).straight(11).kick(10, 8).gap(7, -7, -40).straight(6).to(0, 10).straight(9).waves(2, 9, 1.8).straight(3).kick(12, 8).gap(8, -8, -40).straight(6).to(0, 10).straight(8).kick(22, 7).gap(8, 0).straight(9).finish() },
  { world: 15, name: 'Wellenritt', build: () => T(6).straight(9).boost(2).waves(2, 16, 5).straight(3).waves(3, 9, 2).straight(3).boost(3).waves(2, 20, 6.4).straight(4).waves(6, 3.4, 0.5).straight(5).kick(26, 7).gap(9, 0).straight(9).finish() },
  { world: 15, name: 'Weltreise', rev: 1, build: () => T(23).straight(10).waves(3, 9, 1.8).straight(4).straight(3).stones(3, 4, 2.6).straight(10).kick(22, 7).gap(8, -0.5).straight(9).to(-46, 7).straight(5).to(0, 9).straight(4).waves(6, 3.4, 0.5).straight(4).spring(11).straight(1).gap(8, 3.4).straight(14)
    .slope(3, 40, 5).straight(4).slope(3, 44, 5).straight(6).gap(5, -7, -38).straight(6).to(0, 10).straight(4).cave(t => t.straight(4).waves(3, 7, 1.4).straight(3).slope(2, 30, 5).straight(4), 4.2, 0.6, 9).straight(5).dark(t => t.straight(3).to(30, 6).to(-30, 6).to(30, 6).to(-30, 6).to(0, 7).straight(4))
    .boost(3).pit(48, 8, 4, 10).straight(10).hops(21, 5.6, 2, 11).straight(9).gap(4, -2).straight(7).gap(4, -2).straight(8).boost(5).kick(36, 9).gap(23, 0.5, -26).straight(9).to(0, 11).straight(6).waves(2, 12, 2.4).straight(6).finish() },
  // drawn by hand: up and back, down through bumpers, and what only few can do
  ...[['Kehrtwende', D.kehrtwende], ['Walfahrt', D.walfahrt], ['Murmelbahn', D.murmelbahn], ['Hoch hinaus', D.turm], ['Tiefer Schacht', D.schacht]].map(([name, build]) => ({ world: 16, name, build })),
  ...[['Kreisregen', D.kreisregen], ['Lange Rutsche', D.rutsche], ['Bällebad', D.ballbad], ['Trichter', D.trichter], ['Großer Sturz', D.grossersturz]].map(([name, build]) => ({ world: 17, name, build })),
  ...[['Nadelöhr', D.nadeloehr], ['Rückspiegel', D.rueckspiegel], ['Herzschlag', D.herzschlag], ['Hüpfkasten', D.huepfkasten], ['Meisterstück', D.meisterstueck]].map(([name, build]) => ({ world: 18, name, build })),
];

const cache = new Map();
export const gravityOf = world => GRAVITY * (WORLDS[world].gravity || 1);
export function trackOf(i) {
  if (!cache.has(i)) { const t = LEVELS[i].build(), sharp = HAZARDS[LEVELS[i].id]; t.gravity = gravityOf(LEVELS[i].world); cache.set(i, t);
    if (sharp) { for (const [x, y, n] of sharp.beds) { for (let k = 0; k < n; k++) t.thorns.push({ x: x + k * 0.62, y, s: 0.62, a: 0 }); t.lines.push([{ x: x - 0.4, y }, { x: x + n * 0.62 - 0.22, y }]); } for (const [x, y, r] of sharp.saws) t.discs.push({ x, y, r }); } }
  return cache.get(i);
}
LEVELS.forEach((l, i) => { l.id = WORLDS[l.world].id + (i % 5 + 1); });

// ---- own tracks: a list of bricks, each [kind, size 0..2] ----
export const PIECES = [
  ['g', 'Gerade', (t, n) => t.straight([4, 8, 14][n])],
  ['h', 'Hoch', (t, n) => t.slope([1.6, 3, 5][n], [24, 34, 46][n], 5).straight(1)],
  ['r', 'Runter', (t, n) => t.slope(-[1.6, 3, 5][n], [24, 34, 46][n], 5).straight(1)],
  ['w', 'Hügel', (t, n) => t.waves(2, [6, 8, 10][n], [0.9, 1.5, 2.4][n])],
  ['b', 'Waschbrett', (t, n) => t.waves([4, 7, 10][n], 2.6, 0.34)],
  ['s', 'Sprung', (t, n) => t.straight(2).kick([18, 26, 32][n], 7).gap([5, 8, 11][n], 0, [0, -8, -14][n]).straight(3).to(0, 8).straight(3)],
  ['l', 'Looping', (t, n) => t.straight(3).loop([2.4, 3, 4][n]).straight([5, 5.5, 6.5][n])],
  ['f', 'Trampolin', (t, n) => t.straight(3).spring([7.5, 9.5, 12][n]).straight(1).gap([5, 8, 11][n], [1, 1.6, 3][n]).straight([9, 11, 13][n])],
  ['t', 'Turbo', (t, n) => t.boost([2, 3, 5][n]).straight(1)],
  ['k', 'Klötze', (t, n) => t.bricks([1, 2, 3][n], [3, 3, 5][n])],
  ['p', 'Wippe', (t, n) => t.straight(1).seesaw([5, 7, 9][n]).straight(3)],
  ['i', 'Eis', (t, n) => t.ice(q => q.straight([6, 11, 18][n]))],
  ['x', 'Lücke', (t, n) => t.gap([2, 3.2, 4.4][n], [-0.4, -0.9, -1.4][n]).straight(3)],
  ['d', 'Dornen', (t, n) => { const dx = [2.8, 4, 5.4][n], m = [2, 4, 6][n]; t.straight(2).kick([16, 20, 24][n], 7); t.way(q => { q.gap(0.25, -1.15).straight(0.3); for (let i = 0; i < m; i++) q.thorn((dx - 0.9 - (m - 1) * 0.62) / 2 + i * 0.62 + 0.15, 0, 0.62); q.straight(dx - 0.8); }); t.ways.pop(); t.gap(dx, -0.2, -10).straight(1.5).to(0, 8).straight(4); }],
  ['a', 'Säge', (t, n) => { const r = [0.7, 1, 1.4][n], w = [8, 10, 13][n], h = [0.5, 0.8, 1.2][n]; t.disc(w / 2, h + 2.9 + r, r); t.waves(1, w, h); }],
  ['o', 'Kreise', (t, n) => { const deep = [5, 9, 14][n], w = 9; t.straight(3); for (let y = 0.5; y < deep - 3; y += 1.5) t.peg(w, -y, 0.72); for (let y = 2.8, odd = 0; y < deep - 3; y += 3, odd ^= 1) for (const x of odd ? [3, 6.6] : [1.4, 4.9]) t.peg(x, -y, 0.6); t.gap(-5, 2.6 - deep, -72).to(-12, 5).straight(w + 5).to(0, 9).straight(3); }],
  ['z', 'Gezeichnet', (t, n, d) => { const v = [...(d || '')].map(c => parseInt(c, 36)), gx = v[0] * 0.4, gy = (v[1] - 17) * 0.4, p = []; let x = 0, y = 0; if (gx || gy) t.gap(gx, gy); for (let i = 2; i + 1 < v.length; i += 2) p.push([x += v[i] / 10, y += (v[i + 1] - 17) / 10]); if (!gx && !gy) t.to(Math.atan2(p[0][1], p[0][0]) * 57.3, 3.5); t.curve(p); }], // without a gap it bends softly into the line
];
export const DRAWN = /^[0-9a-z]{2}([1-9a-z][0-9a-z]){2,240}$/; // a line drawn with the finger: how far from the last end it begins, then steps to the right and up in tenths of a metre
export function drawn(points, from) { // finger positions in metres become such a line, smoothed; null if it is too short
  let p = []; for (const q of points) if (!p.length || q.x > p[p.length - 1].x + 0.05) { const l = p[p.length - 1]; p.push(l && (q.y - l.y) / (q.x - l.x) > 5 ? { x: q.x, y: l.y + (q.x - l.x) * 5 } : l && (q.y - l.y) / (q.x - l.x) < -5 ? { x: q.x, y: l.y - (q.x - l.x) * 5 } : q); }
  if (p.length < 3 || p[p.length - 1].x - p[0].x < 1.5) return null; const even = (l, step) => { const out = [l[0]]; let need = step; for (let i = 1; i < l.length; i++) { let a = l[i - 1], d = Math.hypot(l[i].x - a.x, l[i].y - a.y); while (d >= need) { const k = need / d; a = { x: a.x + (l[i].x - a.x) * k, y: a.y + (l[i].y - a.y) * k }; out.push(a); d -= need; need = step; } need -= d; } return out; };
  p = even(p, 0.4); for (let r = 0; r < 5; r++) p = p.map((q, i) => i && i < p.length - 1 ? { x: (p[i - 1].x + q.x * 2 + p[i + 1].x) / 4, y: (p[i - 1].y + q.y * 2 + p[i + 1].y) / 4 } : q); p = even(p, 1.2); if (p.length < 3) return null;
  const c = v => Math.max(0, Math.min(35, v)).toString(36), s = p[0]; let gx = Math.round((s.x - from.x) / 0.4), gy = Math.round((s.y - from.y) / 0.4); if (gx < 3) gx = gy = 0; // begun close to the end: it goes on from there
  let text = c(gx) + c(gy + 17), x = s.x, y = s.y; for (const q of p.slice(1, 240)) { const u = Math.max(1, Math.min(35, Math.round((q.x - x) * 10))), v = Math.max(-17, Math.min(18, Math.round((q.y - y) * 10))); text += c(u) + c(v + 17); x += u / 10; y += v / 10; } return DRAWN.test(text) ? text : null;
}
const pieceMap = new Map(PIECES.map(p => [p[0], p]));

// A track must stay above the floor, so the start height follows from its lowest point.
export function buildOwn(pieces, world = 0) {
  const make = h => {
    const t = new Track(h), marks = [];
    t.straight(5);
    let free = false; for (const [k, n, d] of pieces) { if (free && k !== 'z') t.to(0, 5); free = k === 'z'; const x0 = t.x, y0 = t.y; pieceMap.get(k)[2](t, n, d); marks.push({ x0, y0, x1: t.x, y1: t.y }); }
    if (free) t.to(0, 5); t.finish(); t.marks = marks; t.gravity = gravityOf(world);
    return t;
  };
  const probe = make(0);
  return make(Math.max(3, 2.6 - probe.low));
}
export const encode = m => `LOOP1-${m.world}-${m.pieces.map(([k, n, d]) => k + n + (d ? `(${d})` : '')).join('')}-${m.par ? Math.round(m.par * 10) : 0}`;
export function decode(text) {
  const m = /LOOP1-(\d{1,2})-((?:[a-y][0-2]|z[0-2]\([0-9a-z]+\)){1,120})-(\d{1,4})/.exec(text || '');
  if (!m || +m[1] >= WORLDS.length) return null;
  const pieces = m[2].match(/[a-y]\d|z\d\([^)]+\)/g).map(s => s[0] === 'z' ? ['z', +s[1], s.slice(3, -1)] : [s[0], +s[1]]);
  if (!pieces.every(([k, , d]) => pieceMap.has(k) && (k !== 'z' || DRAWN.test(d)))) return null;
  return { world: +m[1], pieces, par: +m[3] / 10 || 0 };
}
export const guessPar = track => Math.round((track.end.x / 11.8 + 1.2) * 10) / 10;
