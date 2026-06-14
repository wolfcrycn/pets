create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  display_name text not null,
  avatar_url text,
  bio text not null default '',
  verified boolean not null default false,
  donation_total numeric(10, 2) not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.cats (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  english_name text,
  age_label text not null,
  age_months integer not null check (age_months >= 0),
  breed text not null,
  sex text not null default 'unknown' check (sex in ('female', 'male', 'unknown')),
  size text not null,
  coat_color text not null,
  distance_km numeric(6, 2) not null default 0,
  image_url text not null,
  gallery_urls text[] not null default '{}',
  traits text[] not null default '{}',
  tags text[] not null default '{}',
  requirements text[] not null default '{}',
  bio text not null,
  status text not null default 'available' check (status in ('available', 'pending', 'adopted')),
  featured boolean not null default false,
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.favorites (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  cat_id uuid not null references public.cats(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (profile_id, cat_id)
);

create table if not exists public.adoption_applications (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  cat_id uuid not null references public.cats(id) on delete cascade,
  applicant_name text not null,
  phone text not null,
  address text not null,
  housing_type text not null,
  other_pets boolean not null,
  home_size text not null,
  enclosed_balcony boolean not null,
  experience text not null,
  commitment_accepted boolean not null default false,
  status text not null default 'pending' check (status in ('pending', 'reviewing', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  cat_id uuid references public.cats(id) on delete set null,
  title text not null,
  body text not null,
  sender_name text not null default '心与胡须团队',
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.success_stories (
  id uuid primary key default gen_random_uuid(),
  cat_name text not null,
  title text not null,
  excerpt text not null,
  image_url text not null,
  adopter_name text not null,
  adopter_avatar_url text,
  adopted_at timestamptz not null,
  published_at timestamptz not null default now()
);

create index if not exists cats_status_featured_idx on public.cats (status, featured, display_order);
create index if not exists cats_distance_idx on public.cats (distance_km);
create index if not exists favorites_profile_id_idx on public.favorites (profile_id);
create index if not exists favorites_cat_id_idx on public.favorites (cat_id);
create index if not exists adoption_applications_profile_created_idx
  on public.adoption_applications (profile_id, created_at desc);
create index if not exists adoption_applications_cat_id_idx on public.adoption_applications (cat_id);
create index if not exists messages_profile_created_idx on public.messages (profile_id, created_at desc);
create index if not exists messages_unread_profile_idx on public.messages (profile_id)
  where read = false;
create index if not exists success_stories_published_idx on public.success_stories (published_at desc);

alter table public.profiles enable row level security;
alter table public.cats enable row level security;
alter table public.favorites enable row level security;
alter table public.adoption_applications enable row level security;
alter table public.messages enable row level security;
alter table public.success_stories enable row level security;

insert into public.profiles (id, display_name, avatar_url, bio, verified, donation_total)
values (
  '00000000-0000-0000-0000-000000000001',
  '莎拉·米勒',
  'https://lh3.googleusercontent.com/aida-public/AB6AXuCYhVvRDqFBIBAm_Dd7o7s_7ENIvZKekIoImJkw-2KkPVmN9GXsc8mjobY2QMa8QLboTnOOGTd2rR-KnQDBCc90U4GOQZ-5C-AFzf9ZmRcSRekphcEMTvoKaN9YgaWabX2HrFJYiNr9RD_cGB83U3Z6dH73M6eXPWEuEkG6uwCJHi1CwqaqiPcYaD5c8aZBVB4VWJN9cDPv3SulNsi2PQY4uTfDuBihTcZyvbda4VNxPINX38D-nmHTYiZMUyg0Dhygekm0gZX0idRS',
  '爱猫人士，准寄养家庭，坚信每一只流浪猫都值得拥有一个温暖的家。',
  true,
  50
)
on conflict (id) do update set
  display_name = excluded.display_name,
  avatar_url = excluded.avatar_url,
  bio = excluded.bio,
  verified = excluded.verified,
  donation_total = excluded.donation_total;

insert into public.cats (
  slug, name, english_name, age_label, age_months, breed, sex, size, coat_color,
  distance_km, image_url, gallery_urls, traits, tags, requirements, bio, status, featured, display_order
)
values
(
  'mochi',
  '麻薯',
  'Mochi',
  '2 岁',
  24,
  '中华田园猫',
  'female',
  '中型',
  '橘色',
  3,
  'https://lh3.googleusercontent.com/aida-public/AB6AXuAWj-2zYA-QVyY55Zz57MGGJJXqYFGyGwgksZNH-ph2Dr8pQ5XMwd7Ri5gt_kVFQUTAezHbhcXCq3ja9wpBhEAY2hOnJSJ4lHp6dh2yjWOAtfKYMAl3wjff3mpKSXCeRmZTsIbO5oK9XGbqs6Ngi4XJf8yYaj7yTWMz--Ry21hKbSumDRWNcxBJbuOXZNDkU6Ln1f6WOYWDn1MbSmUzE5SWfbZGX1mVsBEbrm52fvMunocopyPg1GF9i67gOub1YTfUChDeqgqC7xHR',
  array[
    'https://lh3.googleusercontent.com/aida-public/AB6AXuAWj-2zYA-QVyY55Zz57MGGJJXqYFGyGwgksZNH-ph2Dr8pQ5XMwd7Ri5gt_kVFQUTAezHbhcXCq3ja9wpBhEAY2hOnJSJ4lHp6dh2yjWOAtfKYMAl3wjff3mpKSXCeRmZTsIbO5oK9XGbqs6Ngi4XJf8yYaj7yTWMz--Ry21hKbSumDRWNcxBJbuOXZNDkU6Ln1f6WOYWDn1MbSmUzE5SWfbZGX1mVsBEbrm52fvMunocopyPg1GF9i67gOub1YTfUChDeqgqC7xHR'
  ],
  array['温柔', '喜欢抱抱'],
  array['已接种疫苗', '已绝育', '对孩子友好', '喜欢抱抱'],
  array['窗户/阳台已封网', '有稳定的医疗支出能力', '仅限室内生活'],
  '麻薯是在一家面包店附近避雨时被发现的。尽管开头很艰难，但她性格极其温柔。她非常喜欢蜷缩在人的膝盖上，当你挠她耳后时，她会像小引擎一样发出满足的呼噜声。她正在寻找一个安静的家，成为那里的焦点。',
  'available',
  true,
  1
),
(
  'oliver',
  '奥利弗',
  'Oliver',
  '2 岁',
  24,
  '本地短毛猫',
  'male',
  '中型',
  '狸花',
  5.5,
  'https://lh3.googleusercontent.com/aida-public/AB6AXuBkl7I1HxOhPKTgiaAtpaOx5VMJ4xxp5O4tIN33Ec09n-gp9GqhRAEaDD4CbcGsT3BISB-RPgxXmB2jb03K1q-PEss8V5gnYc5f0eo4lmXkFbn0VbXM_qxQjEv9wrf-5uV-Z5wCYIMVi7oKP3o_1sl0HMmbwafJ8WghLpZ-m41rC-G0mJmE808xeSQzi4CxuJ7EgS7Udq5wNc98GyaCwHyC_8ZwOwCuT79klIoBTifQ_X7J0x0YHVbIXrOx2JbVhdIDXqH_2LVobJuI',
  array['https://lh3.googleusercontent.com/aida-public/AB6AXuBkl7I1HxOhPKTgiaAtpaOx5VMJ4xxp5O4tIN33Ec09n-gp9GqhRAEaDD4CbcGsT3BISB-RPgxXmB2jb03K1q-PEss8V5gnYc5f0eo4lmXkFbn0VbXM_qxQjEv9wrf-5uV-Z5wCYIMVi7oKP3o_1sl0HMmbwafJ8WghLpZ-m41rC-G0mJmE808xeSQzi4CxuJ7EgS7Udq5wNc98GyaCwHyC_8ZwOwCuT79klIoBTifQ_X7J0x0YHVbIXrOx2JbVhdIDXqH_2LVobJuI'],
  array['爱玩', '亲人'],
  array['已接种疫苗', '已绝育', '适合新手'],
  array['每天陪玩 20 分钟', '定期驱虫', '仅限室内生活'],
  '奥利弗精力充沛，最喜欢追逐逗猫棒。它对陌生人适应很快，适合愿意陪它玩耍的家庭。',
  'available',
  true,
  2
),
(
  'luna',
  '露娜',
  'Luna',
  '4 个月',
  4,
  '奶牛猫',
  'female',
  '小型',
  '黑白',
  2.2,
  'https://lh3.googleusercontent.com/aida-public/AB6AXuDb0Pw1TGs2sl2dPKj5I_gxpsoJcKciYF6Gm7_6-gBvVDnWAZzFVBNcAyvTzLb160GS0NI7IG4bhW7arHJH6jtrj5XdJsdXj51GnSPo0BIFXgS5fAgau42J9bdNMdRCXlbP7YUWlQpDAhnUwxa6jeRE_MoWij2b17iuJHWTas8zy-FC8o6d-r4WTu1jVQK3lxoXpedzFhR5Gam07CkLa_iv2YdR8GWlK32ahebV2na8nd_O3QAqJfOXN76avvSrb8--n2yfefVN7dyk',
  array['https://lh3.googleusercontent.com/aida-public/AB6AXuDb0Pw1TGs2sl2dPKj5I_gxpsoJcKciYF6Gm7_6-gBvVDnWAZzFVBNcAyvTzLb160GS0NI7IG4bhW7arHJH6jtrj5XdJsdXj51GnSPo0BIFXgS5fAgau42J9bdNMdRCXlbP7YUWlQpDAhnUwxa6jeRE_MoWij2b17iuJHWTas8zy-FC8o6d-r4WTu1jVQK3lxoXpedzFhR5Gam07CkLa_iv2YdR8GWlK32ahebV2na8nd_O3QAqJfOXN76avvSrb8--n2yfefVN7dyk'],
  array['粘人', '幼猫'],
  array['已完成基础体检', '正在疫苗流程中', '可与其他猫相处'],
  array['接受幼猫成长期开销', '家中危险物品已收纳', '仅限室内生活'],
  '露娜是一只好奇心旺盛的小猫，会跟着人到处走。她需要一个愿意陪伴她长大的家庭。',
  'available',
  true,
  3
),
(
  'naitang',
  '奶糖',
  'Toffee',
  '9 岁',
  108,
  '长毛混种',
  'female',
  '中型',
  '奶油色',
  4.7,
  'https://lh3.googleusercontent.com/aida-public/AB6AXuAAQ1qJNWWLdVgOfVSO_vn9iMp8MSBHjzdcH9uwgzYZTXeGZP8vYJYG0FblqCFRNu7M6MUApmnSYlhlLG3K11MeCLPXBRCcWCkpRXYeDy06VbTnyc3rYEZCfJv-fsADnZY4Utx_pdE27ZMndh8gheNZz3r1liQAMHdRbJKDFqGYlcb5UvB-rtY4ZShHK1SX10BkQoq0pTdT5UzLDJ2s0EtfPOCohVu9Vu9x0xXvHijdeackpkIKbWeYoPbPN-afJn466BaRvwT0AVeK',
  array['https://lh3.googleusercontent.com/aida-public/AB6AXuAAQ1qJNWWLdVgOfVSO_vn9iMp8MSBHjzdcH9uwgzYZTXeGZP8vYJYG0FblqCFRNu7M6MUApmnSYlhlLG3K11MeCLPXBRCcWCkpRXYeDy06VbTnyc3rYEZCfJv-fsADnZY4Utx_pdE27ZMndh8gheNZz3r1liQAMHdRbJKDFqGYlcb5UvB-rtY4ZShHK1SX10BkQoq0pTdT5UzLDJ2s0EtfPOCohVu9Vu9x0xXvHijdeackpkIKbWeYoPbPN-afJn466BaRvwT0AVeK'],
  array['老龄猫', '安静'],
  array['已接种疫苗', '已绝育', '适合安静家庭'],
  array['定期体检', '提供安静休息空间', '仅限室内生活'],
  '奶糖是一位安静的老朋友，喜欢晒太阳和慢慢靠近信任的人。她适合节奏稳定、愿意陪伴老龄猫的家庭。',
  'available',
  false,
  4
),
(
  'doudou',
  '豆豆',
  'Bean',
  '3 岁',
  36,
  '三花猫',
  'female',
  '小型',
  '三花',
  6.1,
  'https://lh3.googleusercontent.com/aida-public/AB6AXuCqu3hLGWI0_RFr1hEmoat95sJWsuY5suLrlBNNrGfKpj78qFd39KvQqFE1dHEKM_ZOXwqUS8Tl3RV2Fz2a5BIPkgIaYYzdCOIFDJVhK7o-U1SFfl7i-XP0G2RfL3cunAnpaAcsLV3kcxuEkrzZjyi9ouBLahbu_tAEFlCVZoAx8m6OEiF0DfjbBPURES1aa_Jz-CY2pGTswJv3sCsm_Qd3bIP-_3jqA16Lt67ZGgjMuCh47kSGY58UFYd5r1P4Ru0c9gcfyAyfEzWG',
  array['https://lh3.googleusercontent.com/aida-public/AB6AXuCqu3hLGWI0_RFr1hEmoat95sJWsuY5suLrlBNNrGfKpj78qFd39KvQqFE1dHEKM_ZOXwqUS8Tl3RV2Fz2a5BIPkgIaYYzdCOIFDJVhK7o-U1SFfl7i-XP0G2RfL3cunAnpaAcsLV3kcxuEkrzZjyi9ouBLahbu_tAEFlCVZoAx8m6OEiF0DfjbBPURES1aa_Jz-CY2pGTswJv3sCsm_Qd3bIP-_3jqA16Lt67ZGgjMuCh47kSGY58UFYd5r1P4Ru0c9gcfyAyfEzWG'],
  array['特殊照顾', '慢热'],
  array['已接种疫苗', '已绝育', '需要耐心陪伴'],
  array['有照顾经验优先', '可接受复诊安排', '仅限室内生活'],
  '豆豆曾经历过受伤恢复期，现在状态稳定。她会慢慢建立信任，适合愿意给她时间和空间的人。',
  'available',
  false,
  5
)
on conflict (slug) do update set
  name = excluded.name,
  english_name = excluded.english_name,
  age_label = excluded.age_label,
  age_months = excluded.age_months,
  breed = excluded.breed,
  sex = excluded.sex,
  size = excluded.size,
  coat_color = excluded.coat_color,
  distance_km = excluded.distance_km,
  image_url = excluded.image_url,
  gallery_urls = excluded.gallery_urls,
  traits = excluded.traits,
  tags = excluded.tags,
  requirements = excluded.requirements,
  bio = excluded.bio,
  status = excluded.status,
  featured = excluded.featured,
  display_order = excluded.display_order;

insert into public.success_stories (
  id, cat_name, title, excerpt, image_url, adopter_name, adopter_avatar_url, adopted_at, published_at
)
values (
  '00000000-0000-0000-0000-000000000201',
  'Bella',
  'Bella 的回家之路',
  '在雨中的门廊下被发现时，Bella 胆小又害怕。经过两个月的悉心照料，她变成了“呼噜机器”。上周，她终于找到了永远的家。',
  'https://lh3.googleusercontent.com/aida-public/AB6AXuAAQ1qJNWWLdVgOfVSO_vn9iMp8MSBHjzdcH9uwgzYZTXeGZP8vYJYG0FblqCFRNu7M6MUApmnSYlhlLG3K11MeCLPXBRCcWCkpRXYeDy06VbTnyc3rYEZCfJv-fsADnZY4Utx_pdE27ZMndh8gheNZz3r1liQAMHdRbJKDFqGYlcb5UvB-rtY4ZShHK1SX10BkQoq0pTdT5UzLDJ2s0EtfPOCohVu9Vu9x0xXvHijdeackpkIKbWeYoPbPN-afJn466BaRvwT0AVeK',
  'Sarah T.',
  'https://lh3.googleusercontent.com/aida-public/AB6AXuCqu3hLGWI0_RFr1hEmoat95sJWsuY5suLrlBNNrGfKpj78qFd39KvQqFE1dHEKM_ZOXwqUS8Tl3RV2Fz2a5BIPkgIaYYzdCOIFDJVhK7o-U1SFfl7i-XP0G2RfL3cunAnpaAcsLV3kcxuEkrzZjyi9ouBLahbu_tAEFlCVZoAx8m6OEiF0DfjbBPURES1aa_Jz-CY2pGTswJv3sCsm_Qd3bIP-_3jqA16Lt67ZGgjMuCh47kSGY58UFYd5r1P4Ru0c9gcfyAyfEzWG',
  now() - interval '2 days',
  now() - interval '1 day'
)
on conflict (id) do update set
  cat_name = excluded.cat_name,
  title = excluded.title,
  excerpt = excluded.excerpt,
  image_url = excluded.image_url,
  adopter_name = excluded.adopter_name,
  adopter_avatar_url = excluded.adopter_avatar_url,
  adopted_at = excluded.adopted_at,
  published_at = excluded.published_at;

insert into public.favorites (profile_id, cat_id)
select '00000000-0000-0000-0000-000000000001', id
from public.cats
where slug = 'mochi'
on conflict (profile_id, cat_id) do nothing;

insert into public.messages (id, profile_id, cat_id, title, body, sender_name, read, created_at)
select
  '00000000-0000-0000-0000-000000000301',
  '00000000-0000-0000-0000-000000000001',
  id,
  '欢迎来到心与胡须',
  '你可以收藏喜欢的猫咪，提交领养申请，或直接联系救助人。',
  '心与胡须团队',
  false,
  now() - interval '3 hours'
from public.cats
where slug = 'mochi'
on conflict (id) do update set
  title = excluded.title,
  body = excluded.body,
  sender_name = excluded.sender_name,
  read = excluded.read,
  created_at = excluded.created_at;
