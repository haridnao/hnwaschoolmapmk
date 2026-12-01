import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CAMPUS_BUILDINGS,
  CAMPUS_ZONES,
  OVERVIEW_CAMERA,
  computeDayNightLighting,
  formatHourTh,
} from './campusData';

test('all required Mueang Khong School buildings and zones exist', () => {
  const ids = new Set(CAMPUS_BUILDINGS.map((b) => b.id));
  const requiredIds = [
    'gate_1',
    'guardhouse',
    'buddha_statue',
    'pond',
    'ruen_khuen_rang',
    'parking_1',
    'art_building',
    'mechanical_building',
    'home_econ',
    'building_5',
    'dome',
    'flagpole',
    'hall_35',
    'cafeteria',
    'restroom_1',
    'restroom_2',
    'building_3',
    'building_4',
    'parking_2',
    'parking_3',
    'gate_2',
    'building_1',
    'luang_pu_khong',
    'bus_garage',
    'sports_field',
  ];

  for (const id of requiredIds) {
    assert.equal(ids.has(id), true, `Missing required building: ${id}`);
  }
  assert.equal(CAMPUS_ZONES.length, 4);
  assert.equal(OVERVIEW_CAMERA.position.length, 3);
});

test('floating labels include Thai text and unique IDs', () => {
  const seen = new Set<string>();
  for (const b of CAMPUS_BUILDINGS) {
    assert.equal(seen.has(b.id), false, `Duplicate ID: ${b.id}`);
    seen.add(b.id);
    assert.ok(b.nameTh.length > 0);
    assert.ok(b.shortLabel.length > 0);
    assert.notEqual(b.shortLabel, 'โรงจอดรถ 2-3');
    assert.notEqual(b.shortLabel, 'อาคารศิลปะ · โรงจอดรถ');
  }
  const buddha = CAMPUS_BUILDINGS.find((b) => b.id === 'buddha_statue');
  const luangPu = CAMPUS_BUILDINGS.find((b) => b.id === 'luang_pu_khong');
  const pond = CAMPUS_BUILDINGS.find((b) => b.id === 'pond');
  const p1 = CAMPUS_BUILDINGS.find((b) => b.id === 'parking_1');
  const art = CAMPUS_BUILDINGS.find((b) => b.id === 'art_building');
  const mech = CAMPUS_BUILDINGS.find((b) => b.id === 'mechanical_building');
  const home = CAMPUS_BUILDINGS.find((b) => b.id === 'home_econ');
  const p2 = CAMPUS_BUILDINGS.find((b) => b.id === 'parking_2');
  const p3 = CAMPUS_BUILDINGS.find((b) => b.id === 'parking_3');
  assert.equal(buddha?.shortLabel, 'พระพุทธรูป');
  assert.equal(buddha?.showFloatingLabel, true);
  assert.equal(luangPu?.shortLabel, 'หลวงปู่คง');
  assert.equal(luangPu?.showFloatingLabel, true);
  assert.equal(pond?.shortLabel, 'บ่อน้ำ');
  assert.equal(pond?.showFloatingLabel, true);
  assert.equal(p1?.shortLabel, 'โรงจอดรถ');
  assert.equal(p1?.showFloatingLabel, true);
  assert.equal(art?.shortLabel, 'อาคารศิลปะ');
  assert.equal(art?.showFloatingLabel, true);
  assert.equal(mech?.shortLabel, 'อาคารฝ่ายช่างกล');
  assert.equal(mech?.floors, '2 ชั้น');
  assert.equal(mech?.showFloatingLabel, true);
  assert.equal(home?.shortLabel, 'อาคารคหกรรม');
  assert.equal(home?.floors, '1 ชั้น');
  assert.equal(home?.showFloatingLabel, true);
  assert.equal(p2?.shortLabel, 'โรงจอดรถ 2');
  assert.equal(p2?.showFloatingLabel, true);
  assert.equal(p3?.shortLabel, 'โรงจอดรถ 3');
  assert.equal(p3?.showFloatingLabel, true);
});

test('daytime lighting has bright sun and zero night lamps', () => {
  const noon = computeDayNightLighting(12);
  assert.equal(noon.isNight, false);
  assert.equal(noon.nightFactor, 0);
  assert.equal(noon.lampIntensity, 0);
  assert.equal(noon.windowEmissiveIntensity, 0);
  assert.ok(noon.sunIntensity > 1.5);
  assert.equal(noon.phaseLabelTh, 'กลางวัน');
});

test('nighttime lighting illuminates building windows and street lamps', () => {
  const night = computeDayNightLighting(21);
  assert.equal(night.isNight, true);
  assert.equal(night.nightFactor, 1);
  assert.ok(night.lampIntensity > 3.5);
  assert.ok(night.windowEmissiveIntensity > 1.5);
  assert.ok(night.starOpacity > 0.8);
  assert.equal(night.phaseLabelTh, 'กลางคืน');
});

test('dusk lighting produces warm transitional phase', () => {
  const dusk = computeDayNightLighting(18);
  assert.ok(dusk.duskFactor > 0.7);
  assert.ok(dusk.lampIntensity > 0);
  assert.equal(dusk.phaseLabelTh, 'พลบค่ำ');
});

test('formatHourTh formats 24h Thai time cleanly', () => {
  assert.equal(formatHourTh(12), '12:00 น.');
  assert.equal(formatHourTh(18.5), '18:30 น.');
  assert.equal(formatHourTh(21), '21:00 น.');
});
