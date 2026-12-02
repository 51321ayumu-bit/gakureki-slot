# 画像の作り方（生成AI）

今入っている33枚は Gemini で生成し、白背景を `tools/cutout.py` で透明にしたもの。作り直すときは同じ手順で上書きしてください。

ゲームは `img/<ファイル名>.webp`（無ければ `.png`）があれば自動でその画像を使い、無いものは今のイラストのままです。全部そろえなくても、1枚ずつ差し替えられます。

## 作り方

1. 画像生成AI（ChatGPT、Gemini、Midjourney など）に、下の「共通の指定」と各行のプロンプトをつなげて入れる
2. 人物は**背景を透明**にする（生成AIで透明にできない場合は、背景削除ツールで抜く）。縦長 800×1040px 前後
3. 背景は横長 1600×1000px 前後
4. 下の表のファイル名で保存して、GitHubの `img/` フォルダにアップロード（「Add file → Upload files」）。チャットで送ってもらえれば、こちらで配置します

実在の人物の写真や、既存のアニメ・ゲームのキャラクターは使わないでください。

## 共通の指定

- 人物：`semi-realistic Japanese anime illustration, highly detailed, soft studio lighting, upper body portrait from the chest up, facing the viewer, centered, transparent background, no text, no logo`
- 背景：`semi-realistic Japanese anime background art, highly detailed, warm lighting, wide shot, no people, no text, no logo`

同じ雰囲気でそろえるため、1枚目ができたら「同じ画風で」と続けて頼むのがおすすめです。

## 人物（26枚）

| ファイル名 | 内容 | プロンプト |
|---|---|---|
| `student_m_yo.webp` | 男子・年長（5歳） | a 5-year-old Japanese kindergarten boy, light blue kindergarten smock with a name tag, yellow kindergarten hat, big smile |
| `student_m_sho.webp` | 男子・小学生（9歳） | a 9-year-old Japanese elementary school boy, polo shirt, black randoseru school backpack straps on shoulders, cheerful |
| `student_m_chu.webp` | 男子・中学生（13歳） | a 13-year-old Japanese junior high school boy, black gakuran uniform with gold buttons and stand-up collar |
| `student_m_ko.webp` | 男子・高校生（16歳） | a 16-year-old Japanese high school boy, navy blazer uniform with striped tie, short hair |
| `student_m_ronin.webp` | 男子・浪人生（19歳） | a 19-year-old Japanese young man studying for university entrance exams, gray hoodie, glasses, white headband, determined expression |
| `final_m_med.webp` | 男子・医師になった姿 | a young Japanese male doctor in a white coat over blue scrubs, stethoscope, confident smile |
| `final_m_phd.webp` | 男子・大学院修了 | a young Japanese man in a black academic gown and mortarboard cap, graduation ceremony, proud smile |
| `final_m_grad.webp` | 男子・大学卒業式 | a young Japanese man in a dark suit at a university graduation ceremony, joyful |
| `final_m_job.webp` | 男子・社会人 | a young Japanese man in a business suit, first day at work, gentle smile |
| `student_f_yo.webp` | 女子・年長（5歳） | a 5-year-old Japanese kindergarten girl, light blue kindergarten smock with a name tag, yellow kindergarten hat, big smile |
| `student_f_sho.webp` | 女子・小学生（9歳） | a 9-year-old Japanese elementary school girl, polo shirt, red randoseru school backpack straps on shoulders, cheerful |
| `student_f_chu.webp` | 女子・中学生（13歳） | a 13-year-old Japanese junior high school girl, navy sailor uniform with red scarf |
| `student_f_ko.webp` | 女子・高校生（16歳） | a 16-year-old Japanese high school girl, navy blazer uniform with red ribbon, long hair |
| `student_f_ronin.webp` | 女子・浪人生（19歳） | a 19-year-old Japanese young woman studying for university entrance exams, gray hoodie, glasses, white headband, determined expression |
| `final_f_med.webp` | 女子・医師になった姿 | a young Japanese female doctor in a white coat over blue scrubs, stethoscope, confident smile |
| `final_f_phd.webp` | 女子・大学院修了 | a young Japanese woman in a black academic gown and mortarboard cap, graduation ceremony, proud smile |
| `final_f_grad.webp` | 女子・大学卒業式 | a young Japanese woman in a pink kimono top and purple hakama with a flower hair ornament at a university graduation ceremony, joyful |
| `final_f_job.webp` | 女子・社会人 | a young Japanese woman in a business suit, first day at work, gentle smile |
| `cast_mom.webp` | お母さん | a Japanese mother in her 40s, hair in a bun, beige cardigan, warm smile |
| `cast_dad.webp` | お父さん | a Japanese father in his 40s, glasses, shirt and tie, calm expression |
| `cast_en.webp` | 園の先生 | a young Japanese kindergarten teacher, ponytail, pink apron, kind smile |
| `cast_sho.webp` | 小学校の担任 | a Japanese elementary school teacher in her 30s, bob hair, glasses, cardigan, friendly |
| `cast_chu.webp` | 中学校の担任 | a Japanese junior high school teacher in his 30s, short hair, blue track jacket, energetic |
| `cast_ko.webp` | 高校の担任 | a Japanese high school teacher in his 50s, side-parted hair, glasses, shirt and tie, serious but kind |
| `cast_juku.webp` | 塾の先生 | a Japanese cram school teacher in his 30s, white shirt with rolled sleeves, red headband reading 必勝, fiery expression |
| `cast_yobi.webp` | 予備校の講師 | a Japanese prep school lecturer in his 50s, gray hair, glasses, dark suit, holding chalk |

## 背景（7枚）

| ファイル名 | 内容 | プロンプト |
|---|---|---|
| `bg_yo.webp` | 幼稚園の教室 | a bright Japanese kindergarten classroom, crayon drawings on the wall, sunny window |
| `bg_sho.webp` | 小学校の教室 | a Japanese elementary school classroom with a green chalkboard, wooden desks, afternoon sunlight |
| `bg_chu.webp` | 中学校の教室 | a Japanese junior high school classroom, chalkboard with math equations |
| `bg_ko.webp` | 高校の教室（夕方） | a Japanese high school classroom at sunset, chalkboard reading a countdown to the exam |
| `bg_ronin.webp` | 予備校の講義室 | a large Japanese prep school lecture hall at night, rows of desks, bright ceiling lights |
| `bg_exam.webp` | 試験会場 | a Japanese university entrance exam hall, clock on the wall, tense atmosphere |
| `bg_rush.webp` | RUSH背景 | abstract radiant rainbow sunburst background with sparkles, festive pachinko style, vibrant colors |
