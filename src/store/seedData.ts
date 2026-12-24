import type {
  CareerSave,
  CareerVaultWorkspace,
  GameMode,
  SaveStatus,
} from '../types';

export function createId(prefix = 'id'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function createEmptySave(params: {
  name: string;
  gameVersion: string;
  mode: GameMode;
  status?: SaveStatus;
  description?: string;
  currentSeasonLabel?: string;
  nationalTeam?: string;
}): CareerSave {
  const now = new Date().toISOString();
  return {
    id: createId('save'),
    name: params.name.trim() || 'Save Mới',
    gameVersion: params.gameVersion.trim() || 'FL27',
    mode: params.mode,
    status: params.status ?? 'active',
    archived: false,
    description: params.description?.trim() ?? '',
    currentSeasonLabel: params.currentSeasonLabel?.trim() || 'Mùa 1',
    createdAt: now,
    updatedAt: now,
    playerProfile: {
      name: 'Cầu thủ mới',
      nationality: params.nationalTeam?.trim() || 'Việt Nam',
      nationalTeam: params.nationalTeam?.trim() || 'Việt Nam',
      position: 'CF',
      secondaryPositions: 'SS, RWF',
      preferredFoot: 'Right',
      heightCm: 178,
      currentOvr: 72,
      currentClub: 'CLB khởi đầu',
      shirtNumber: 10,
      bio: '',
    },
    balSeasons: [],
    transfers: [],
    milestones: [],
    managerProfile: {
      name: 'HLV mới',
      nationality: 'Việt Nam',
      currentClub: 'CLB khởi đầu',
      primaryFormation: '4-3-3',
      tacticalStyle: 'Kiểm soát bóng & Pressing tầm cao',
      bio: '',
    },
    managerSeasons: [],
    customProfile: {
      title: params.name.trim() || 'Chiến dịch Custom',
      subtitle: 'Hành trình bóng đá tùy chỉnh',
      clubOrTeam: 'CLB / Đội tuyển',
      roleLabel: 'Vai trò',
      ratingLabel: 'Mục tiêu',
      ratingValue: 'Vô địch',
      bio: '',
    },
    customSeasons: [],
    trophies: [],
    notes: [],
  };
}

export function createSeedWorkspace(): CareerVaultWorkspace {
  const now = '2026-12-24T08:00:00.000Z';

  const fl27BalSave: CareerSave = {
    id: 'save_fl27_bal_main',
    name: 'FL27 — Become A Legend',
    gameVersion: 'FL27',
    mode: 'BAL',
    status: 'active',
    archived: false,
    description:
      'Sự nghiệp Become A Legend chính trên Football Life 27. Vừa khép lại Mùa 2 rực rỡ với cú đúp UEFA Europa League & UEFA Super Cup, chuẩn bị bước vào Mùa 3.',
    currentSeasonLabel: 'Đầu Mùa 3 (2028/29)',
    createdAt: now,
    updatedAt: now,
    playerProfile: {
      name: 'Cầu thủ BAL (Chỉnh sửa tên)',
      nationality: 'Việt Nam',
      nationalTeam: 'Việt Nam',
      position: 'CF',
      secondaryPositions: 'SS, LWF',
      preferredFoot: 'Right',
      heightCm: 180,
      currentOvr: 81,
      currentClub: 'CLB Mùa 3 (Cập nhật tên CLB)',
      shirtNumber: 10,
      bio: 'Bấm "Chỉnh sửa hồ sơ" để điền tên cầu thủ, CLB hiện tại, số áo, OVR và ảnh đại diện thực tế từ save FL27 của bạn.',
    },
    balSeasons: [
      {
        id: 'bal_s1',
        seasonNumber: 1,
        seasonLabel: 'Mùa 1 (2026/27)',
        club: 'CLB Khởi đầu',
        appearances: 28,
        goals: 10,
        assists: 5,
        avgRating: 6.7,
        endOvr: 75,
        notes: 'Mùa giải ra mắt đội một — cập nhật lại số liệu chính xác từ save của bạn.',
        competitions: [
          {
            id: 'comp_s1_league',
            type: 'League',
            name: 'Giải VĐQG',
            appearances: 24,
            goals: 8,
            assists: 4,
            avgRating: 6.7,
            notes: 'Từng bước chiếm suất đá chính ở lượt về.',
          },
          {
            id: 'comp_s1_cup',
            type: 'Cup',
            name: 'Cúp Quốc gia',
            appearances: 4,
            goals: 2,
            assists: 1,
            avgRating: 6.8,
          },
        ],
      },
      {
        id: 'bal_s2',
        seasonNumber: 2,
        seasonLabel: 'Mùa 2 (2027/28)',
        club: 'CLB Mùa 2',
        appearances: 49,
        goals: 29,
        assists: 13,
        avgRating: 7.35,
        endOvr: 81,
        notes: 'Mùa giải bùng nổ: lên ngôi UEFA Europa League và UEFA Super Cup!',
        competitions: [
          {
            id: 'comp_s2_league',
            type: 'League',
            name: 'Giải VĐQG',
            appearances: 32,
            goals: 18,
            assists: 8,
            avgRating: 7.2,
          },
          {
            id: 'comp_s2_cup',
            type: 'Cup',
            name: 'Cúp Quốc gia',
            appearances: 4,
            goals: 2,
            assists: 1,
            avgRating: 7.0,
          },
          {
            id: 'comp_s2_uel',
            type: 'Continental',
            name: 'UEFA Europa League',
            appearances: 12,
            goals: 8,
            assists: 4,
            avgRating: 7.7,
            notes: 'Vô địch UEFA Europa League!',
          },
          {
            id: 'comp_s2_supercup',
            type: 'Continental',
            name: 'UEFA Super Cup',
            appearances: 1,
            goals: 1,
            assists: 0,
            avgRating: 7.9,
            notes: 'Vô địch Siêu cúp châu Âu!',
          },
        ],
      },
      {
        id: 'bal_s3',
        seasonNumber: 3,
        seasonLabel: 'Mùa 3 (2028/29)',
        club: 'CLB Mùa 3 (Cập nhật tên CLB)',
        appearances: 0,
        goals: 0,
        assists: 0,
        avgRating: 0,
        endOvr: 81,
        notes: 'Đầu Mùa 3 — sẵn sàng nhập thống kê từng giải đấu và hành trình Champions League.',
        competitions: [],
      },
    ],
    transfers: [
      {
        id: 'tr_s1_debut',
        seasonLabel: 'Mùa 1 (2026/27)',
        dateLabel: 'Hè 2026',
        fromClub: 'Học viện Trẻ',
        toClub: 'CLB Khởi đầu',
        type: 'Academy',
        fee: 'Đôn lên đội một',
        notes: 'Bắt đầu sự nghiệp chuyên nghiệp trên FL27.',
      },
    ],
    milestones: [
      {
        id: 'ms_1',
        dateLabel: 'Mùa 1 (2026/27)',
        title: 'Ra mắt sự nghiệp chuyên nghiệp',
        category: 'Debut',
        description: 'Trận đấu đầu tiên trong màu áo CLB khởi đầu ở FL27 BAL.',
      },
      {
        id: 'ms_2',
        dateLabel: 'Cuối Mùa 2 (2027/28)',
        title: 'Đăng quang UEFA Europa League',
        category: 'Trophy',
        description: 'Chức vô địch cúp châu Âu đầu tiên trong sự nghiệp.',
      },
      {
        id: 'ms_3',
        dateLabel: 'Chuyển giao Mùa 2 → Mùa 3',
        title: 'Giành UEFA Super Cup',
        category: 'Trophy',
        description: 'Tiếp nối phong độ châu Âu bằng danh hiệu Siêu cúp châu Âu.',
      },
      {
        id: 'ms_4',
        dateLabel: 'Đầu Mùa 3 (2028/29)',
        title: 'Khởi động Mùa 3 — Chinh phục đỉnh cao mới',
        category: 'Other',
        description: 'Đặt mục tiêu bứt phá OVR, tỏa sáng tại Champions League và ĐTQG.',
      },
    ],
    managerProfile: {
      name: 'HLV',
      nationality: 'Việt Nam',
      currentClub: 'CLB',
      primaryFormation: '4-3-3',
      tacticalStyle: 'Pressing & Phản công nhanh',
    },
    managerSeasons: [],
    customProfile: {
      title: 'FL27 — Become A Legend',
      clubOrTeam: 'CLB Mùa 3',
    },
    customSeasons: [],
    trophies: [
      {
        id: 'trp_s2_uel',
        presetId: 'uel',
        name: 'UEFA Europa League',
        category: 'team',
        seasonLabel: 'Mùa 2 (2027/28)',
        club: 'CLB Mùa 2',
        notes: 'Danh hiệu châu Âu đầu tiên của sự nghiệp FL27 BAL.',
        icon: 'trophy',
        accent: 'gold',
      },
      {
        id: 'trp_s2_supercup',
        presetId: 'uefa-super-cup',
        name: 'UEFA Super Cup',
        category: 'team',
        seasonLabel: 'Mùa 2 (2027/28)',
        club: 'CLB Mùa 2',
        notes: 'Vô địch Siêu cúp châu Âu ngay sau chiến tích Europa League.',
        icon: 'shield',
        accent: 'silver',
      },
    ],
    notes: [
      {
        id: 'note_s3_checklist',
        title: 'Checklist cuối mùa trước khi bấm Next Season',
        tag: 'checklist',
        pinned: true,
        updatedAt: now,
        content: `## Checklist trước khi qua mùa mới (FL27 BAL)

- [ ] Ghi lại đầy đủ **Số trận / Bàn thắng / Kiến tạo / Điểm TB** từng giải đấu (League, Cup, Châu lục, ĐTQG)
- [ ] Cập nhật **OVR cuối mùa** và chỉ số nổi bật vừa tăng
- [ ] Thêm các **Danh hiệu Tập thể & Cá nhân** vừa đoạt vào Phòng Truyền Thống
- [ ] Chụp màn hình bảng thông số + đội hình cuối mùa làm kỷ niệm
- [ ] Kiểm tra đề nghị chuyển nhượng & ghi chú lý do đi/ở
- [ ] **Export JSON** lưu backup (hoặc cập nhật \`public/data/careers.json\`)`,
      },
      {
        id: 'note_s3_story',
        title: 'Nhật ký sự nghiệp — Khởi đầu Mùa 3',
        tag: 'story',
        pinned: false,
        updatedAt: now,
        content: `### Tổng kết nhanh Mùa 2
Khép lại Mùa 2 cực kỳ đáng nhớ với **UEFA Europa League** và **UEFA Super Cup**.

### Mục tiêu Mùa 3
1. Cạnh tranh sòng phẳng tại đấu trường châu Âu cao nhất (UCL).
2. Nâng OVR chạm mốc **84+**.
3. Ghi dấu ấn trong màu áo ĐTQG và hướng tới danh hiệu cá nhân đầu tiên.`,
      },
    ],
  };

  return {
    schemaVersion: 1,
    updatedAt: now,
    activeSaveId: fl27BalSave.id,
    customGameVersions: [],
    customTrophyPresets: [],
    saves: [fl27BalSave],
    gameNotes: [
      {
        id: 'gn_fl27_mods',
        gameVersion: 'FL27',
        title: 'FL27 — Sider Mods, Patch & Phím tắt hay dùng',
        tag: 'mods',
        pinned: true,
        updatedAt: now,
        content: `## Kho cấu hình Football Life 27 (FL27)

### Danh sách Mod / Sider đang cài
- **Gameplay Mod:** _(ghi tên mod gameplay đang dùng)_
- **Stadium Server / Facepack / Kitserver:** _(ghi phiên bản pack)_
- **Scoreboard & Adboards:** _(ghi bộ scoreboard đang kích hoạt)_

### Phím tắt nhanh
| Phím | Chức năng |
| --- | --- |
| \`Space\` | Mở/Đóng Sider Overlay |
| \`1\` | Chuyển module trong Sider |
| \`PageUp / PageDown\` | Đổi tùy chọn trong module |

### Lỗi hay gặp & Cách xử lý
- Nếu crash trước trận cúp châu Âu: kiểm tra lại \`sider.ini\` và thứ tự \`lua.module\`.`,
      },
      {
        id: 'gn_fl27_upgrade',
        gameVersion: 'FL27',
        title: 'Kế hoạch nâng cấp từ FL27 sang FL28',
        tag: 'upgrade',
        pinned: false,
        updatedAt: now,
        content: `## Kế hoạch chuyển đổi FL27 → FL28

- [ ] Hoàn thành hoặc chốt mốc rõ ràng cho save **FL27 — Become A Legend**
- [ ] Đổi trạng thái save FL27 sang **Hoàn thành** hoặc **Archive** để lưu kỷ niệm dài hạn
- [ ] Ghi lại các chỉ số face/boots/build cầu thủ nếu muốn tái tạo nhân vật sang FL28
- [ ] Tạo save mới gắn tag \`FL28\` trong **Career Vault** (dữ liệu cũ giữ nguyên 100%)`,
      },
    ],
  };
}
