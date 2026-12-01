export type CampusZoneId = 'south' | 'center' | 'west' | 'east';

export interface CampusZoneMeta {
  id: CampusZoneId;
  nameTh: string;
  directionTh: string;
  accentHex: string;
}

export interface BuildingInfo {
  id: string;
  nameTh: string;
  shortLabel: string;
  zone: CampusZoneId;
  summaryTh: string;
  detailsTh: string;
  floors?: string;
  position: [number, number, number];
  labelOffset: [number, number, number];
  cameraOffset: [number, number, number];
  focusTargetOffset: [number, number, number];
  showFloatingLabel: boolean;
}

export interface DayNightLightingState {
  hour: number;
  isNight: boolean;
  nightFactor: number; // 0 = bright midday, 1 = deep night
  duskFactor: number; // 0..1 sunset/sunrise warmth
  skyColorHex: string;
  fogColorHex: string;
  sunColorHex: string;
  sunIntensity: number;
  sunPosition: [number, number, number];
  hemiSkyHex: string;
  hemiGroundHex: string;
  hemiIntensity: number;
  ambientLightIntensity: number;
  lampIntensity: number;
  windowEmissiveIntensity: number;
  starOpacity: number;
  phaseLabelTh: string;
}

export const OVERVIEW_CAMERA = {
  position: [-18, 104, 148] as [number, number, number],
  target: [-8, 2, 2] as [number, number, number],
};

export const CAMPUS_ZONES: CampusZoneMeta[] = [
  {
    id: 'south',
    nameTh: 'โซนด้านหน้า',
    directionTh: 'ทิศใต้ · ถนนใหญ่',
    accentHex: '#D97706',
  },
  {
    id: 'center',
    nameTh: 'โซนกลาง',
    directionTh: 'ลานกิจกรรม · อาคารเรียน',
    accentHex: '#0284C7',
  },
  {
    id: 'west',
    nameTh: 'โซนตะวันตก',
    directionTh: 'อาคาร 1 · สนามกีฬา',
    accentHex: '#2563EB',
  },
  {
    id: 'east',
    nameTh: 'โซนตะวันออก',
    directionTh: 'อาคาร 3-4 · ประตู 2',
    accentHex: '#059669',
  },
];

export const CAMPUS_BUILDINGS: BuildingInfo[] = [
  // Front / South Zone
  {
    id: 'gate_1',
    nameTh: 'ประตู 1 และป้ายโรงเรียน',
    shortLabel: 'ประตู 1 · โรงเรียนเมืองคง',
    zone: 'south',
    summaryTh: 'ทางเข้าหลักฝั่งทิศใต้ พร้อมป้ายชื่อโรงเรียนเมืองคงฝั่งซ้าย',
    detailsTh: 'เชื่อมต่อกับถนนใหญ่ด้านหน้าโรงเรียน มีซุ้มประตูโค้งสวยงาม และป้ายชื่อโรงเรียนเมืองคงขนาดใหญ่อยู่ทางฝั่งซ้ายของประตู 1',
    position: [-26, 0, 49],
    labelOffset: [-6, 13.5, 0],
    cameraOffset: [8, 17, 30],
    focusTargetOffset: [-6, 3, -1],
    showFloatingLabel: true,
  },
  {
    id: 'guardhouse',
    nameTh: 'ป้อมยาม',
    shortLabel: 'ป้อมยาม',
    zone: 'south',
    summaryTh: 'อาคารป้อมยามรักษาความปลอดภัยด้านหลังประตู 1',
    detailsTh: 'อาคารขนาดเล็กตั้งอยู่ด้านหลังประตูทางเข้า 1 สำหรับดูแลความปลอดภัยและการเข้า-ออกของนักเรียนและผู้มาติดต่อ',
    floors: '1 ชั้น',
    position: [-21.5, 0, 44.5],
    labelOffset: [0, 5.5, 0],
    cameraOffset: [10, 11, 18],
    focusTargetOffset: [0, 1.8, 0],
    showFloatingLabel: true,
  },
  {
    id: 'buddha_statue',
    nameTh: 'พระพุทธรูปประจำโรงเรียน',
    shortLabel: 'พระพุทธรูป',
    zone: 'south',
    summaryTh: 'ลานพระพุทธรูปด้านหลังป้ายโรงเรียน ประตู 1',
    detailsTh: 'ประดิษฐานอยู่บนฐานชุกชีบริเวณสวนหย่อมด้านหลังป้ายชื่อโรงเรียนเมืองคงและประตู 1 ก่อนถึงอาคาร 1',
    position: [-40.5, 0, 36],
    labelOffset: [0, 7.2, 0],
    cameraOffset: [10, 10, 16],
    focusTargetOffset: [-2.5, 2.2, 0],
    showFloatingLabel: true,
  },
  {
    id: 'pond',
    nameTh: 'บ่อน้ำสวนหย่อม',
    shortLabel: 'บ่อน้ำ',
    zone: 'south',
    summaryTh: 'บ่อน้ำเล็ก ๆ พร้อมกอบัวข้างลานพระพุทธรูป',
    detailsTh: 'บ่อน้ำประดับสวนขนาดเล็กตั้งอยู่เคียงข้างลานพระพุทธรูป มีโขดหิน ใบบัว และดอกบัวช่วยเพิ่มความร่มรื่นหน้าโรงเรียน',
    position: [-50.5, 0, 35],
    labelOffset: [0, 3.8, 0],
    cameraOffset: [10, 10, 15],
    focusTargetOffset: [1.5, 1, 0],
    showFloatingLabel: true,
  },
  {
    id: 'ruen_khuen_rang',
    nameTh: 'อาคารเรือนคืนรัง',
    shortLabel: 'เรือนคืนรัง',
    zone: 'south',
    summaryTh: 'อาคารต้อนรับและเรือนรับรองบริเวณหน้าประตู 1',
    detailsTh: 'ตั้งอยู่ด้านขวาเมื่อผ่านประตู 1 เข้ามา เป็นอาคารชั้นเดียวหลังคาสีแดงอิฐ บรรยากาศร่มรื่น',
    floors: '1 ชั้น',
    position: [-19, 0, 34],
    labelOffset: [0, 8.5, 0],
    cameraOffset: [18, 17, 24],
    focusTargetOffset: [0, 2, 0],
    showFloatingLabel: true,
  },
  {
    id: 'parking_1',
    nameTh: 'โรงจอดรถ',
    shortLabel: 'โรงจอดรถ',
    zone: 'south',
    summaryTh: 'โรงจอดรถหลังคาสีฟ้าด้านหลังอาคารเรือนคืนรัง',
    detailsTh: 'อาคารจอดรถหลังคาสีฟ้า ตั้งอยู่ด้านหลังอาคารเรือนคืนรังและติดกับอาคารศิลปะ สำหรับจอดรถนักเรียนและบุคลากร',
    position: [-9, 0, 34],
    labelOffset: [0, 6.2, 0],
    cameraOffset: [14, 14, 20],
    focusTargetOffset: [0, 2, 0],
    showFloatingLabel: true,
  },
  {
    id: 'art_building',
    nameTh: 'อาคารศิลปะ',
    shortLabel: 'อาคารศิลปะ',
    zone: 'south',
    summaryTh: 'อาคารปฏิบัติการศิลปะด้านหน้าโดมอเนกประสงค์',
    detailsTh: 'อยู่ด้านหน้าของโดมอเนกประสงค์ ถัดจากโรงจอดรถและอาคารเรือนคืนรัง เป็นอาคารเรียนวิชาศิลปะและกิจกรรมสร้างสรรค์',
    floors: '1 ชั้น',
    position: [6, 0, 34],
    labelOffset: [0, 8.5, 0],
    cameraOffset: [16, 16, 22],
    focusTargetOffset: [0, 2, 0],
    showFloatingLabel: true,
  },
  {
    id: 'mechanical_building',
    nameTh: 'อาคารฝ่ายช่างกล',
    shortLabel: 'อาคารฝ่ายช่างกล',
    zone: 'south',
    summaryTh: 'อาคารปฏิบัติการและห้องเรียนฝ่ายช่างกล 2 ชั้น',
    detailsTh: 'อาคารเรียน 2 ชั้นตั้งอยู่ฝั่งซ้ายถัดจากอาคารศิลปะ สำหรับการเรียนการสอนและฝึกปฏิบัติงานฝ่ายช่างกล',
    floors: '2 ชั้น',
    position: [29.5, 0, 40],
    labelOffset: [0, 11.2, 0],
    cameraOffset: [14, 15, 22],
    focusTargetOffset: [0, 3.5, 0],
    showFloatingLabel: true,
  },
  {
    id: 'home_econ',
    nameTh: 'อาคารเรียนคหกรรม',
    shortLabel: 'อาคารคหกรรม',
    zone: 'south',
    summaryTh: 'อาคารปฏิบัติการวิชาคหกรรมศาสตร์ฝั่งหน้าโรงเรียน',
    detailsTh: 'อาคารชั้นเดียวตั้งอยู่ฝั่งขวาถัดจากอาคารฝ่ายช่างกล บริเวณโซนด้านหน้าฝั่งตะวันออก',
    floors: '1 ชั้น',
    position: [43, 0, 40],
    labelOffset: [0, 7.6, 0],
    cameraOffset: [14, 14, 21],
    focusTargetOffset: [0, 2, 0],
    showFloatingLabel: true,
  },
  {
    id: 'accounting_buildings',
    nameTh: 'อาคารเรียนบัญชี 1 และ 2',
    shortLabel: 'อาคารบัญชี 1-2',
    zone: 'south',
    summaryTh: 'กลุ่มอาคารเรียนฝั่งมุมตะวันออกเฉียงใต้',
    detailsTh: 'อาคารเรียนคู่ 2 หลัง ตั้งอยู่ริมรั้วด้านหน้าฝั่งตะวันออกใกล้ทางโค้งถนนใหญ่',
    floors: '1 ชั้น',
    position: [65, 0, 40],
    labelOffset: [0, 8, 0],
    cameraOffset: [18, 18, 25],
    focusTargetOffset: [0, 2, 0],
    showFloatingLabel: false,
  },

  // Center Zone
  {
    id: 'building_5',
    nameTh: 'อาคาร 5',
    shortLabel: 'อาคาร 5',
    zone: 'center',
    summaryTh: 'อาคารเรียนสีครีม 3 ชั้น ใต้ถุนสูง 3 เมตร',
    detailsTh: 'อาคารเรียนหลักสีครีมหลังคาสีเหลืองสดใส ชั้นล่างเป็นใต้ถุนโล่งสูง 3 เมตรสำหรับนั่งพักผ่อนและทำกิจกรรม',
    floors: '3 ชั้น (มีใต้ถุน 3 ม.)',
    position: [-18, 0, 0],
    labelOffset: [0, 16, 0],
    cameraOffset: [24, 22, 28],
    focusTargetOffset: [0, 5, 0],
    showFloatingLabel: true,
  },
  {
    id: 'dome',
    nameTh: 'โดมอเนกประสงค์',
    shortLabel: 'โดมอเนกประสงค์',
    zone: 'center',
    summaryTh: 'อาคารโดมหลังคาโค้งขนาดใหญ่ พร้อมสนามบาสเกตบอล',
    detailsTh: 'ศูนย์กลางกิจกรรมนักเรียนและพลศึกษา ภายในมีสนามบาสเกตบอลมาตรฐานและไฟส่องสว่างตอนกลางคืน',
    floors: 'โถงสูงโปร่ง',
    position: [4, 0, 0],
    labelOffset: [0, 16.5, 0],
    cameraOffset: [24, 24, 34],
    focusTargetOffset: [0, 4, 0],
    showFloatingLabel: true,
  },
  {
    id: 'flagpole',
    nameTh: 'เสาธงชาติ',
    shortLabel: 'เสาธงชาติ',
    zone: 'center',
    summaryTh: 'ลานหน้าเสาธงชาติใจกลางโรงเรียนเมืองคง',
    detailsTh: 'ตั้งอยู่บริเวณลานกิจกรรมกลางแจ้งถัดจากโดมอเนกประสงค์ ใช้สำหรับเข้าแถวเคารพธงชาติและพิธีสำคัญ',
    position: [23, 0, 10],
    labelOffset: [0, 18, 0],
    cameraOffset: [15, 16, 22],
    focusTargetOffset: [0, 6, 0],
    showFloatingLabel: true,
  },
  {
    id: 'hall_35',
    nameTh: 'หอประชุม 35 ปี',
    shortLabel: 'หอประชุม 35 ปี',
    zone: 'center',
    summaryTh: 'หอประชุมใหญ่ด้านบนของโดมอเนกประสงค์ มีใต้ถุนสูง 3 เมตร',
    detailsTh: 'ตั้งอยู่ทางทิศเหนือ (ด้านบน) ของโดมอเนกประสงค์ เป็นอาคารสูงหลังคาสีแดงมีใต้ถุนโล่งสูง 3 เมตรและบันไดทางขึ้นด้านหน้า',
    floors: 'อาคารสูง (มีใต้ถุน 3 ม.)',
    position: [2, 0, -33],
    labelOffset: [0, 15.5, 0],
    cameraOffset: [22, 20, 28],
    focusTargetOffset: [0, 5, 0],
    showFloatingLabel: true,
  },
  {
    id: 'cafeteria',
    nameTh: 'โรงอาหาร',
    shortLabel: 'โรงอาหาร',
    zone: 'center',
    summaryTh: 'โรงอาหารกลางด้านข้างหอประชุม 35 ปี',
    detailsTh: 'บริการอาหารและเครื่องดื่มสำหรับนักเรียน ตั้งอยู่ติดกับหอประชุม 35 ปีและลานทางเดินกลาง',
    floors: '1 ชั้น',
    position: [21, 0, -33],
    labelOffset: [0, 9.5, 0],
    cameraOffset: [16, 16, 22],
    focusTargetOffset: [0, 2.5, 0],
    showFloatingLabel: true,
  },
  {
    id: 'restroom_1',
    nameTh: 'ห้องน้ำ 1 (อาคารสีเขียว)',
    shortLabel: 'ห้องน้ำ 1',
    zone: 'center',
    summaryTh: 'อาคารห้องน้ำหลังคาสีเขียวหลังที่ 1 ข้างโรงอาหาร',
    detailsTh: 'อาคารห้องน้ำนักเรียนหลังคาสีเขียว ตั้งอยู่ติดกับโรงอาหารทางฝั่งทิศเหนือของสนามกลาง',
    floors: '1 ชั้น',
    position: [36, 0, -33],
    labelOffset: [0, 8.2, 0],
    cameraOffset: [12, 14, 18],
    focusTargetOffset: [0, 2, 0],
    showFloatingLabel: true,
  },
  {
    id: 'restroom_2',
    nameTh: 'ห้องน้ำ 2 (อาคารสีเขียว)',
    shortLabel: 'ห้องน้ำ 2',
    zone: 'center',
    summaryTh: 'อาคารห้องน้ำหลังคาสีเขียวหลังที่ 2 ข้างโรงอาหาร',
    detailsTh: 'อาคารห้องน้ำนักเรียนหลังคาสีเขียวหลังที่ 2 ถัดจากห้องน้ำ 1 ใกล้โซนอาคาร 3 และโรงจอดรถ 3',
    floors: '1 ชั้น',
    position: [48, 0, -33],
    labelOffset: [0, 8.2, 0],
    cameraOffset: [12, 14, 18],
    focusTargetOffset: [0, 2, 0],
    showFloatingLabel: true,
  },

  // West Zone (Left on map / Right when looking out)
  {
    id: 'building_1',
    nameTh: 'อาคาร 1',
    shortLabel: 'อาคาร 1',
    zone: 'west',
    summaryTh: 'อาคารสูง 4 ชั้น ตึกสีฟ้า ไม่มีใต้ถุน',
    detailsTh: 'อาคารเรียนทรงสูง 4 ชั้นทาสีฟ้าขาว ตั้งติดพื้นไม่มีใต้ถุน อยู่ระหว่างสนามกีฬากับอาคาร 5',
    floors: '4 ชั้น (ไม่มีใต้ถุน)',
    position: [-41, 0, 1],
    labelOffset: [0, 20.5, 0],
    cameraOffset: [26, 24, 30],
    focusTargetOffset: [0, 7, 0],
    showFloatingLabel: true,
  },
  {
    id: 'luang_pu_khong',
    nameTh: 'พระพุทธรูปหลวงปู่คง',
    shortLabel: 'หลวงปู่คง',
    zone: 'west',
    summaryTh: 'พระพุทธรูปขนาดเล็กหน้าอาคาร 1',
    detailsTh: 'พระพุทธรูปขนาดเล็กประดิษฐานอยู่บริเวณด้านหน้าอาคาร 1 ริมทางเดินสายหลักของโรงเรียน',
    position: [-34.4, 0, 12],
    labelOffset: [0, 4.6, 0],
    cameraOffset: [10, 8, 12],
    focusTargetOffset: [-1.5, 1.5, 0],
    showFloatingLabel: true,
  },
  {
    id: 'bus_garage',
    nameTh: 'โรงจอดรถบัสโรงเรียน',
    shortLabel: 'โรงจอดรถบัส',
    zone: 'west',
    summaryTh: 'โรงจอดรถบัสและรถรับส่งนักเรียนด้านหลังอาคาร 1',
    detailsTh: 'ตั้งอยู่บริเวณมุมตะวันตกเฉียงเหนือใกล้แนวต้นไม้รอบรั้ว มีหลังคาคลุมจอดรถบัสโรงเรียนได้อย่างเป็นระเบียบ',
    position: [-41, 0, -32],
    labelOffset: [0, 9.5, 0],
    cameraOffset: [18, 16, 24],
    focusTargetOffset: [0, 2.5, 0],
    showFloatingLabel: true,
  },
  {
    id: 'sports_field',
    nameTh: 'สนามกีฬาโรงเรียน',
    shortLabel: 'สนามกีฬา',
    zone: 'west',
    summaryTh: 'ลู่วิ่งกรีฑาและสนามฟุตบอลมาตรฐานฝั่งตะวันตก',
    detailsTh: 'สนามหญ้าสีเขียวสดล้อมรอบด้วยลู่วิ่งสีแดง พร้อมประตูฟุตบอลทั้งสองฝั่งและแนวต้นไม้ร่มรื่นรอบรั้วโรงเรียน',
    position: [-71, 0, 2],
    labelOffset: [0, 10, 0],
    cameraOffset: [26, 34, 42],
    focusTargetOffset: [0, 1, 0],
    showFloatingLabel: true,
  },

  // East Zone (Right on map / Left when looking out)
  {
    id: 'building_3',
    nameTh: 'อาคาร 3',
    shortLabel: 'อาคาร 3',
    zone: 'east',
    summaryTh: 'อาคารเรียน 2 ชั้น มีใต้ถุน 1 ชั้น หลังคาสีเขียว',
    detailsTh: 'อาคารเรียนฝั่งตะวันออก โดดเด่นด้วยหลังคาสีเขียวสดใสและชั้นล่างแบบใต้ถุนโล่ง 1 ชั้น',
    floors: '2 ชั้น (มีใต้ถุน 1 ชั้น)',
    position: [42, 0, 1],
    labelOffset: [0, 13.5, 0],
    cameraOffset: [24, 20, 28],
    focusTargetOffset: [0, 4, 0],
    showFloatingLabel: true,
  },
  {
    id: 'building_4',
    nameTh: 'อาคาร 4',
    shortLabel: 'อาคาร 4',
    zone: 'east',
    summaryTh: 'อาคารเรียน 2 ชั้น หลังคาสีน้ำตาล',
    detailsTh: 'ตั้งอยู่ถัดจากอาคาร 3 ทางฝั่งตะวันออก ตัวอาคาร 2 ชั้น หลังคาทรงจั่วสีน้ำตาลอบอุ่น',
    floors: '2 ชั้น',
    position: [62, 0, 1],
    labelOffset: [0, 13, 0],
    cameraOffset: [24, 20, 28],
    focusTargetOffset: [0, 4, 0],
    showFloatingLabel: true,
  },
  {
    id: 'parking_2',
    nameTh: 'โรงจอดรถ 2',
    shortLabel: 'โรงจอดรถ 2',
    zone: 'east',
    summaryTh: 'โรงจอดรถหลังคาสีฟ้าด้านหลังอาคาร 4',
    detailsTh: 'อาคารหลังคาสีฟ้าตั้งอยู่ด้านหลัง (ฝั่งตะวันออก) ของอาคาร 4 สำหรับจอดรถนักเรียนและบุคลากรใกล้โซนตะวันออก',
    position: [75, 0, 2],
    labelOffset: [0, 7.2, 0],
    cameraOffset: [16, 14, 20],
    focusTargetOffset: [0, 2, 0],
    showFloatingLabel: true,
  },
  {
    id: 'parking_3',
    nameTh: 'โรงจอดรถ 3',
    shortLabel: 'โรงจอดรถ 3',
    zone: 'east',
    summaryTh: 'โรงจอดรถมอเตอร์ไซค์ฝั่งตะวันออกเฉียงเหนือใกล้ประตู 2',
    detailsTh: 'ตั้งอยู่บริเวณทิศเหนือของอาคาร 4 ใกล้ประตู 2 มีหลังคาสีฟ้าคลุมพื้นที่จอดรถอย่างเป็นระเบียบ',
    position: [71, 0, -32],
    labelOffset: [0, 7.5, 0],
    cameraOffset: [18, 16, 22],
    focusTargetOffset: [0, 2, 0],
    showFloatingLabel: true,
  },
  {
    id: 'gate_2',
    nameTh: 'ประตู 2 และถนนใหญ่ฝั่งตะวันออก',
    shortLabel: 'ประตู 2',
    zone: 'east',
    summaryTh: 'ประตูทางเข้า-ออกฝั่งตะวันออก พร้อมป้ายชื่อโรงเรียน',
    detailsTh: 'เชื่อมต่อกับโค้งถนนใหญ่ด้านข้างโรงเรียน สะดวกต่อการสัญจรเข้าสู่โซนอาคาร 3 และอาคาร 4',
    position: [88, 0, -18],
    labelOffset: [0, 10, 0],
    cameraOffset: [24, 17, 22],
    focusTargetOffset: [-4, 3, 0],
    showFloatingLabel: true,
  },
];

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpHexColor(hexA: string, hexB: string, t: number): string {
  const cleanA = hexA.replace('#', '');
  const cleanB = hexB.replace('#', '');
  const rA = parseInt(cleanA.slice(0, 2), 16);
  const gA = parseInt(cleanA.slice(2, 4), 16);
  const bA = parseInt(cleanA.slice(4, 6), 16);
  const rB = parseInt(cleanB.slice(0, 2), 16);
  const gB = parseInt(cleanB.slice(2, 4), 16);
  const bB = parseInt(cleanB.slice(4, 6), 16);

  const r = Math.round(lerp(rA, rB, t)).toString(16).padStart(2, '0');
  const g = Math.round(lerp(gA, gB, t)).toString(16).padStart(2, '0');
  const b = Math.round(lerp(bA, bB, t)).toString(16).padStart(2, '0');
  return `#${r}${g}${b}`;
}

export function formatHourTh(hour: number): string {
  const wrapped = ((hour % 24) + 24) % 24;
  const h = Math.floor(wrapped);
  const m = Math.round((wrapped - h) * 60) % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')} น.`;
}

export function computeDayNightLighting(rawHour: number): DayNightLightingState {
  const hour = Math.max(0, Math.min(24, rawHour));

  // Daylight strength: 0 at night (<5.5 or >19.5), 1 during day (8..17)
  let daylight = 0;
  if (hour >= 5.5 && hour < 8) {
    daylight = clamp01((hour - 5.5) / 2.5);
  } else if (hour >= 8 && hour <= 17) {
    daylight = 1;
  } else if (hour > 17 && hour <= 19.5) {
    daylight = clamp01(1 - (hour - 17) / 2.5);
  }

  const nightFactor = clamp01(1 - daylight);

  // Dusk/dawn warmth peaks around 6:30 and 18:00
  const dawnPeak = Math.exp(-Math.pow((hour - 6.6) / 1.0, 2));
  const duskPeak = Math.exp(-Math.pow((hour - 18.1) / 1.05, 2));
  const duskFactor = clamp01(Math.max(dawnPeak, duskPeak));

  // Sky color blending: vibrant sunny cyan -> warm golden dusk -> deep midnight blue
  const daySky = '#87CEFA';
  const duskSky = '#F59E7A';
  const nightSky = '#0F172A';
  let skyColorHex = lerpHexColor(daySky, duskSky, duskFactor * 0.85);
  skyColorHex = lerpHexColor(skyColorHex, nightSky, Math.pow(nightFactor, 1.35));

  const dayFog = '#C7EAFF';
  const duskFog = '#FDBA8C';
  const nightFog = '#162238';
  let fogColorHex = lerpHexColor(dayFog, duskFog, duskFactor * 0.8);
  fogColorHex = lerpHexColor(fogColorHex, nightFog, Math.pow(nightFactor, 1.3));

  // Sun arc from East (+X) at 6:00 to overhead at 12:00 to West (-X) at 18:00
  const sunProgress = clamp01((hour - 6) / 12);
  const sunAngle = sunProgress * Math.PI; // 0 -> PI
  const sunX = Math.cos(sunAngle) * -110; // East (+110 at 6am? cos(0)=1 -> flip if needed, keep bright front-left/right)
  const sunY = Math.max(18, Math.sin(sunAngle) * 115);
  const sunZ = 55;

  const daySunColor = '#FFF3D6';
  const duskSunColor = '#FF8C42';
  const moonColor = '#93C5FD';
  let sunColorHex = lerpHexColor(daySunColor, duskSunColor, duskFactor);
  sunColorHex = lerpHexColor(sunColorHex, moonColor, nightFactor);

  const sunIntensity = lerp(2.2, 0.45, nightFactor);
  const hemiSkyHex = lerpHexColor('#BAE6FD', '#3B5998', nightFactor);
  const hemiGroundHex = lerpHexColor('#65A30D', '#1E293B', nightFactor);
  const hemiIntensity = lerp(1.05, 0.42, nightFactor);
  const ambientLightIntensity = lerp(0.32, 0.18, nightFactor);

  // Lights turn on smoothly once hour passes 17:30 or before 6:30
  const lightsOnFactor = clamp01((nightFactor - 0.18) / 0.55);
  const lampIntensity = lightsOnFactor * 4.2;
  const windowEmissiveIntensity = lightsOnFactor * 2.2;
  const starOpacity = clamp01((nightFactor - 0.45) / 0.5);

  let phaseLabelTh = 'กลางวัน';
  if (hour < 6 || hour >= 19.2) {
    phaseLabelTh = 'กลางคืน';
  } else if (hour < 8.5) {
    phaseLabelTh = 'ตอนเช้า';
  } else if (hour >= 17) {
    phaseLabelTh = 'พลบค่ำ';
  }

  return {
    hour,
    isNight: nightFactor >= 0.55,
    nightFactor,
    duskFactor,
    skyColorHex,
    fogColorHex,
    sunColorHex,
    sunIntensity,
    sunPosition: [-sunX, sunY, sunZ],
    hemiSkyHex,
    hemiGroundHex,
    hemiIntensity,
    ambientLightIntensity,
    lampIntensity,
    windowEmissiveIntensity,
    starOpacity,
    phaseLabelTh,
  };
}
