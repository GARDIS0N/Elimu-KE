/* Blueprints: Pre-Primary (PP1–PP2) and Lower Primary (Grade 1–3). Sample content. */

import { ls, ss, st, type SubjectSpec } from '../curriculum-kit'

export function prePrimaryBlueprints(pp: 1 | 2): SubjectSpec[] {
  const count = pp === 1 ? 10 : 20
  return [
    {
      key: 'language',
      name: 'Language Activities',
      description: 'Listening, speaking, pre-reading and pre-writing through play, songs and stories.',
      icon: 'BookOpen',
      accent: 'sky',
      strands: [
        st('Listening and Speaking', 'Using words to communicate with others.', [
          ss('Conversations', [
            ls('Greetings and polite words', 'Use polite greetings and respond appropriately.', 'We greet people at home, at school and in the shop. Polite words such as "please", "thank you" and "sorry" help us live well with others.', ['Greet elders and friends politely', 'Say "please", "thank you" and "sorry"', 'Answer simple questions about yourself']),
            ls('Talking about my day', 'Describe simple things you do each day.', 'We use words to tell others what we do in the morning, at school and at night. Pictures help us remember the order of our day.', ['Name two activities you do at school', 'Use words like "first", "then" and "last"', 'Listen when a friend is speaking']),
          ]),
          ss('Sounds around us', [
            ls('Listening to sounds and rhymes', 'Identify sounds and enjoy rhymes.', 'We listen carefully to sounds at home and school, such as birds, rain and bells. Rhymes and songs help us hear the sounds that make up words.', ['Name sounds you hear around you', 'Join in a rhyme or song', 'Clap the beat of a simple rhyme']),
          ]),
        ]),
        st('Pre-Reading', 'Book handling, pictures and letter sounds.', [
          ss('Print awareness', [
            ls('Handling books and pictures', 'Hold a book well and talk about pictures.', 'We hold books the right way up and turn one page at a time. Pictures tell us what a story is about.', ['Hold a book the right way', 'Turn pages carefully', 'Tell a simple story from pictures']),
          ]),
          ss('Letter sounds', [
            ls('Recognising letter sounds', 'Recognise the sounds of some letters.', `We listen to the sounds at the start of our names and words. In PP${pp} we practise ${pp === 1 ? 'common letter sounds' : 'letter sounds and simple words'}.`, ['Say the sound at the start of your name', 'Match objects with the same beginning sound', pp === 2 ? 'Join letter sounds to make simple words' : 'Repeat simple sounds and rhymes']),
          ]),
        ]),
        st('Pre-Writing', 'Building finger strength for writing.', [
          ss('Fine motor control', [
            ls('Patterns and tracing', 'Draw lines and patterns with control.', 'Before we write letters we practise lines, curves and circles. Tracing patterns helps our fingers become strong and steady.', ['Trace straight and curved lines', 'Draw circles and loops', 'Hold a pencil correctly']),
          ]),
        ]),
      ],
    },
    {
      key: 'math',
      name: 'Mathematical Activities',
      description: 'Counting, numbers, shapes and patterns discovered through play.',
      icon: 'Calculator',
      accent: 'forest',
      strands: [
        st('Numbers', 'Counting and recognising numbers.', [
          ss('Counting', [
            ls(`Counting objects 1 to ${count}`, `Count and compare groups of up to ${count} objects.`, 'We count things around us every day, such as cups, sticks and learners. Counting one by one helps us know how many there are.', [`Count objects one by one up to ${count}`, 'Say the number names in order', 'Match the last number to the size of the group'], { tryIt: { question: 'How many eyes do two children have?', answer: '4' } }),
            ls('More, fewer and equal', 'Compare two groups to say which has more or fewer.', 'We compare groups by matching one object to one object. The group with objects left over has more.', ['Use the words "more", "fewer" and "equal"', 'Match objects one to one', 'Make two groups equal']),
          ]),
          ss('Number recognition', [
            ls('Matching numbers to quantities', 'Match number symbols to groups of objects.', 'The symbol "3" stands for a group of three things. We can match a number card to the right number of objects.', ['Recognise numbers 1 to ' + count, 'Match a number card to the right count', 'Write numbers from 1 to ' + count]),
          ]),
        ]),
        st('Measurement and Patterns', 'Comparing size, sorting and shapes.', [
          ss('Size and length', [
            ls('Big and small, long and short', 'Compare objects by size and length.', 'We compare objects using words such as big, small, long and short. We can also put objects in order from smallest to biggest.', ['Compare two objects by size', 'Compare two objects by length', 'Order three objects from smallest to biggest']),
          ]),
          ss('Sorting and patterns', [
            ls('Sorting by colour and shape', 'Sort objects and copy simple patterns.', 'Sorting means putting things in groups that are alike. Patterns repeat in a neat order, such as red, blue, red, blue.', ['Sort objects by colour or shape', 'Copy a simple repeating pattern', 'Continue a pattern of two colours']),
          ]),
          ss('Shapes', [
            ls('Naming shapes around us', 'Recognise circles, triangles and squares.', 'Shapes are all around us: a plate is like a circle, a window like a rectangle. We learn their names by looking and feeling.', ['Name a circle, triangle, square and rectangle', 'Find shapes in the classroom', 'Draw a big circle and a small circle']),
          ]),
        ]),
      ],
    },
    {
      key: 'environment',
      name: 'Environmental Activities',
      description: 'Exploring family, school, plants, animals and weather.',
      icon: 'Leaf',
      accent: 'teal',
      strands: [
        st('My Home and School', 'People and things around us.', [
          ss('People around me', [
            ls('My family and my school', 'Name members of your family and the people at school.', 'Our family and school help us grow and learn. We can name the people we meet every day and say what they do.', ['Name family members', 'Name people at school such as the teacher and the head teacher', 'Say how you help at home']),
          ]),
          ss('Things we use', [
            ls('Things we use at home', 'Identify common things at home and say what they are for.', 'At home we use things such as cups, chairs and blankets. Each thing has a use and we should care for it.', ['Name things found at home', 'Say what each thing is used for', 'Keep your things in the right place']),
          ]),
        ]),
        st('Plants and Animals', 'Living things around us.', [
          ss('Plants', [
            ls('Plants in our compound', 'Name plants growing around your home and school.', 'Trees, flowers and grass are plants. Plants give us food, shade and clean air.', ['Name plants around you', 'Point to roots, stem and leaves', 'Say one reason we care for plants']),
          ]),
          ss('Animals', [
            ls('Animals we keep and see', 'Name animals and say where they live.', 'Some animals live with us at home, others live in the bush or in water. All animals need food, water and shelter.', ['Name farm animals and pets', 'Say where different animals live', 'Show how to care for an animal']),
          ]),
        ]),
        st('Weather and Our Surroundings', 'Observing weather and keeping our place clean.', [
          ss('Weather', [
            ls('Sunny, rainy and windy days', 'Describe weather conditions using simple words.', 'Weather changes from day to day. We can look outside and say whether it is sunny, rainy, windy or cloudy.', ['Describe today\'s weather', 'Say what we wear on a rainy day', 'Match clothes and activities to weather']),
          ]),
          ss('Caring for our place', [
            ls('Keeping our classroom clean', 'Practise keeping our classroom and compound clean.', 'A clean classroom is a healthy place to learn. We put litter in the bin and keep our desks tidy.', ['Put litter in the dustbin', 'Keep your desk tidy', 'Help tidy the classroom']),
          ]),
        ]),
      ],
    },
    {
      key: 'creative',
      name: 'Psychomotor and Creative Activities',
      description: 'Hand skills, art, music and movement.',
      icon: 'Palette',
      accent: 'violet',
      strands: [
        st('Fine Motor Skills', 'Using hands with control.', [
          ss('Hand skills', [
            ls('Cutting, tearing and pasting', 'Cut and paste safely to make a simple picture.', 'We cut paper along lines and paste pieces together to make pictures. We handle scissors carefully and point the blades away from people.', ['Hold scissors safely', 'Cut along a straight line', 'Paste pieces to make a picture']),
          ]),
        ]),
        st('Creative Art and Music', 'Colour, sound and movement.', [
          ss('Art and music', [
            ls('Colours and songs', 'Name colours and sing simple songs.', 'Colours make our pictures bright. Songs and clapping games help us feel the rhythm of music.', ['Name primary colours', 'Paint a simple picture', 'Sing a song with actions']),
          ]),
          ss('Movement', [
            ls('Moving our bodies', 'Move safely to music and simple rhythms.', 'Our bodies can jump, skip, hop and stretch. Moving to music makes us strong and happy.', ['Jump and hop on the spot', 'Move to the beat of a drum or song', 'Play a movement game with friends']),
          ]),
        ]),
      ],
    },
    {
      key: 'religious',
      name: 'Religious Education Activities',
      description: 'Values, sharing and caring for one another.',
      icon: 'HeartHandshake',
      accent: 'amber',
      strands: [
        st('Living Together', 'Values that help us live well with others.', [
          ss('Sharing and caring', [
            ls('Sharing with others', 'Show kindness by sharing with others.', 'Sharing shows love and respect. When we share our things and help our friends, everyone feels happy.', ['Share items at school', 'Help a friend who needs help', 'Say kind words']),
            ls('Honesty and kindness', 'Tell the truth and act kindly.', 'Honesty means telling the truth, even when it is hard. Kindness means caring for other people and animals.', ['Tell the truth', 'Speak politely to others', 'Care for animals and plants']),
          ]),
        ]),
        st('Stories and Faith', 'Lessons from stories of good living.', [
          ss('Stories about doing good', [
            ls('Stories about doing good', 'Listen to a story and say what the characters learnt.', 'Many stories teach us to be honest, patient and caring. We listen and share what we learn with our friends.', ['Listen to a story attentively', 'Say what the characters did', 'Say what the story teaches us']),
          ]),
        ]),
      ],
    },
  ]
}

export function lowerPrimaryBlueprints(gradeNum: 1 | 2 | 3): SubjectSpec[] {
  const max = gradeNum === 1 ? 50 : gradeNum === 2 ? 100 : 1000
  return [
    {
      key: 'english',
      name: 'English Language Activities',
      description: 'Listening, speaking, reading and writing in everyday situations.',
      icon: 'BookOpen',
      accent: 'sky',
      strands: [
        st('Listening and Speaking', 'Speaking clearly and listening politely.', [
          ss('Greetings and introductions', [
            ls('Greeting and introducing oneself', 'Greet others and introduce yourself clearly.', 'We use greetings when we meet people in the morning, afternoon or evening. Introducing yourself helps others know your name and where you come from.', ['Use morning, afternoon and evening greetings', 'Say your name and grade clearly', 'Ask simple questions about others']),
          ]),
          ss('Following instructions', [
            ls('Listening and following simple instructions', 'Listen carefully and follow one-step and two-step instructions.', 'Listening means paying full attention to the speaker. Following instructions in the right order helps us do tasks well.', ['Look at the speaker', 'Repeat the instruction in your own words', 'Complete a two-step instruction correctly']),
          ]),
        ]),
        st('Reading', 'Sounds, words and short texts.', [
          ss('Letters and syllables', [
            ls('Blending sounds to read words', 'Blend letter sounds to read short words.', 'Reading starts with knowing letter sounds. We join sounds such as c-a-t to read the word "cat".', ['Say each letter sound clearly', 'Blend sounds to read short words', 'Read common sight words quickly'], { tryIt: { question: 'Join the sounds b-a-g. What word do you get?', answer: 'bag' } }),
          ]),
          ss('Reading aloud', [
            ls('Reading short sentences aloud', 'Read short sentences with correct phrasing and expression.', 'When we read aloud we pause at commas and stop at full stops. Reading regularly makes us faster and more confident.', ['Point to words as you read', 'Pause at commas and stop at full stops', 'Read a short sentence to a partner']),
          ]),
        ]),
        st('Writing', 'Handwriting and simple composition.', [
          ss('Handwriting', [
            ls('Forming letters correctly', 'Write letters with correct shape and size.', 'Good handwriting helps others read our work easily. We sit upright, hold the pencil well and form letters starting from the right place.', ['Sit upright when writing', 'Form capital and small letters correctly', 'Leave spaces between words']),
          ]),
          ss('Sentence writing', [
            ls('Writing about myself', 'Write one or two sentences about yourself.', 'A sentence begins with a capital letter and ends with a full stop. We use sentences to share ideas about ourselves.', ['Begin a sentence with a capital letter', 'End a sentence with a full stop', 'Write two sentences about yourself']),
          ]),
        ]),
      ],
    },
    {
      key: 'kiswahili',
      name: 'Kiswahili Language Activities / KSL',
      description: 'Kusikiliza, kuzungumza, kusoma na kuandika kwa Kiswahili.',
      icon: 'Languages',
      accent: 'orange',
      strands: [
        st('Kusikiliza na Kuzungumza', 'Mazungumzo ya kila siku.', [
          ss('Salamu na utambulisho', [
            ls('Salamu na kujitambulisha', 'Kufikia mwisho wa somo, mwanafunzi aweze kujitambulisha kwa Kiswahili.', 'Tunatumia salamu kama "Habari yako?" na "Shikamoo" tunapokutana na watu. Kujitambulisha kunamaanisha kusema jina lako na unakotoka.', ['Salamu: Habari, Shikamoo, Marahaba', 'Kujitambulisha: Jina langu ni…, Ninatoka…', 'Kwaheri, tutaonana']),
          ]),
        ]),
        st('Kusoma', 'Sauti, silabi na maneno.', [
          ss('Sauti na silabi', [
            ls('Kuchanganya sauti kutengeneza maneno', 'Kufikia mwisho wa somo, mwanafunzi aweze kusoma maneno mafupi.', 'Tunasoma kwa kuunganisha sauti. Kwa mfano, m-a-m-a ni "mama".', ['Tambua sauti za herufi', 'Changanya silabi kama ba, ma, ta', 'Soma maneno mafupi kama "baba" na "mama"'], { tryIt: { question: 'Changanya b-a-b-a. Ni neno gani?', answer: 'baba' } }),
          ]),
        ]),
        st('Kuandika', 'Kuandika maneno na sentensi.', [
          ss('Sentensi fupi', [
            ls('Kuandika kuhusu familia yangu', 'Kufikia mwisho wa somo, mwanafunzi aweze kuandika sentensi kuhusu familia yake.', 'Tunaandika kwa mpangilio wa herufi na maneno. Sentensi huanza na herufi kubwa na kuishia na nukta.', ['Andika maneno kwa herufi sahihi', 'Anza sentensi kwa herufi kubwa', 'Weka nukta mwisho wa sentensi']),
          ]),
        ]),
      ],
    },
    {
      key: 'math',
      name: 'Mathematics',
      description: 'Numbers, measurement and geometry through practical activities.',
      icon: 'Calculator',
      accent: 'forest',
      strands: [
        st('Numbers', 'Counting, operations and fractions.', [
          ss('Whole numbers', [
            ls(`Counting, reading and writing numbers up to ${max}`, `Read, write and order whole numbers up to ${max}.`, 'We use place value to know the value of each digit in a number. The digits 0–9 are used to write any whole number.', [`Count forward and backward up to ${max}`, 'Read and write numbers in words and figures', 'Compare numbers using "greater than" and "less than"'], { tryIt: { question: 'Which number is greater: 27 or 72?', answer: '72' } }),
            ls('Addition and subtraction', 'Add and subtract whole numbers with and without carrying.', 'Addition puts groups together and subtraction takes away. We line up digits by place value before adding or subtracting.', ['Add numbers by place value', 'Subtract numbers by place value', 'Solve word problems using addition and subtraction'], { example: { prompt: 'Add 24 + 8.', steps: ['Write the ones: 4 + 8 = 12. Write 2, carry 1 ten.', 'Add the tens: 2 + 1 carried = 3.', 'Answer: 32'] } }),
          ]),
          ss('Fractions', [
            ls('Halves and quarters', 'Recognise halves and quarters of shapes and groups.', 'A half is one of two equal parts. A quarter is one of four equal parts. Fractions describe equal parts of a whole.', ['Divide a shape into two equal parts and name one half', 'Divide a shape into four equal parts and name one quarter', 'Find half of a small group of objects'], { tryIt: { question: 'What is half of 8 mangoes?', answer: '4 mangoes' } }),
          ]),
        ]),
        st('Measurement', 'Length, mass, money and time.', [
          ss('Length and mass', [
            ls('Comparing and measuring length', 'Compare lengths and measure using non-standard and standard units.', 'Length tells us how long or tall something is. We can compare lengths directly or measure them with sticks, string or a ruler.', ['Compare two lengths using "longer" and "shorter"', 'Measure a table using hand spans or a metre rule', 'Record lengths in centimetres for small objects']),
            ls('Comparing and measuring mass', 'Compare masses and use simple balance scales.', 'Mass tells us how heavy something is. A balance scale helps us compare the mass of two objects.', ['Use "heavier" and "lighter" to compare objects', 'Use a balance scale to compare two items', 'Order three objects by mass']),
          ]),
          ss('Money and time', [
            ls('Kenyan coins and notes', 'Recognise Kenyan currency and work out simple totals.', 'We use Kenyan shillings to buy things in the shop and at the market. Coins and notes have different values that we add to make totals and change.', ['Name the coins and notes used in Kenya', 'Add coins to make a given amount', 'Work out simple change from a shop purchase']),
            ls('Telling the time', 'Read time to the hour and half hour.', 'A clock has an hour hand and a minute hand. We use a.m. for morning and p.m. for afternoon and night.', ['Read time on the hour', 'Read time to the half hour', 'Match daily activities to times of day']),
          ]),
        ]),
        st('Geometry', 'Shapes and patterns around us.', [
          ss('Shapes', [
            ls('Naming 2D shapes', 'Identify and describe 2D shapes by their sides and corners.', 'Two-dimensional shapes are flat. A triangle has 3 sides, a square has 4 equal sides and a circle is round.', ['Name circles, triangles, rectangles and squares', 'Count sides and corners of shapes', 'Find examples of shapes in the classroom'], { tryIt: { question: 'How many sides does a triangle have?', answer: '3' } }),
            ls('Making patterns with shapes', 'Create and continue shape patterns.', 'Patterns repeat in a specific order. We can make patterns with shapes, colours and objects.', ['Copy a shape pattern', 'Continue a pattern with two or three shapes', 'Create your own repeating pattern']),
          ]),
        ]),
      ],
    },
    {
      key: 'environmental',
      name: 'Environmental Activities',
      description: 'Our social and natural environment, health and safety.',
      icon: 'Leaf',
      accent: 'teal',
      strands: [
        st('Social Environment', 'Family, school and community.', [
          ss('My family and community', [
            ls('Members of my family and their roles', 'Identify family members and describe how they help one another.', 'Families are made up of different people who care for each other. Each member has roles and responsibilities at home.', ['Name members of the nuclear and extended family', 'Describe what each member does at home', 'Show respect to family members']),
            ls('Our school and its people', 'Identify people in the school and their responsibilities.', 'Our school has learners, teachers and support staff who work together. We follow school rules to keep everyone safe and happy.', ['Name the people in our school', 'State the duties of the head teacher and teachers', 'Follow school rules']),
          ]),
        ]),
        st('Natural Environment', 'Plants, animals and weather.', [
          ss('Plants and animals', [
            ls('Basic needs of plants and animals', 'State the basic needs of plants and animals.', 'Plants need water, air, sunlight and soil to grow. Animals need food, water, air and shelter.', ['List the needs of plants', 'List the needs of animals', 'Care for a plant or animal at home or school']),
          ]),
          ss('Weather and seasons', [
            ls('Observing weather in my area', 'Observe and record weather using simple symbols.', 'Weather can be sunny, cloudy, rainy or windy. Keeping a simple weather chart helps us see patterns over time.', ['Use weather words correctly', 'Draw weather symbols', 'Keep a simple weekly weather chart']),
          ]),
        ]),
        st('Health and Safety', 'Keeping ourselves safe and clean.', [
          ss('Keeping safe', [
            ls('Safe play and road safety', 'Identify safe and unsafe situations and practise road safety.', 'Safety rules help us avoid accidents. Before crossing a road we stop, look and listen, and we hold an adult\'s hand.', ['List unsafe places and actions at school', 'Demonstrate the stop, look and listen rule', 'Wear a seat belt or helmet where appropriate']),
          ]),
        ]),
      ],
    },
    {
      key: 'hygiene',
      name: 'Hygiene and Nutrition',
      description: 'Personal hygiene, food and health practices.',
      icon: 'HeartPulse',
      accent: 'rose',
      strands: [
        st('Personal Hygiene', 'Keeping our bodies clean and healthy.', [
          ss('Clean habits', [
            ls('Washing hands and keeping clean', 'Practise hand washing and explain why cleanliness matters.', 'Germs are too small to see and can make us sick. Washing hands with soap and running water removes germs.', ['Wash hands before eating and after using the toilet', 'Use soap and clean running water', 'Dry hands with a clean towel']),
            ls('Care of teeth and hair', 'Brush teeth and keep hair clean.', 'Clean teeth stay strong and healthy. We brush in the morning and before bed, and keep our hair neat.', ['Brush teeth twice a day', 'Keep hair neat and clean', 'Use your own comb and toothbrush']),
          ]),
        ]),
        st('Food and Nutrition', 'Choosing food that helps us grow.', [
          ss('Healthy food', [
            ls('Choosing healthy foods', 'Identify healthy foods and explain why they are good for us.', 'Healthy foods give our bodies energy and help us grow. We should eat a variety of foods and drink clean water.', ['Name energy-giving foods', 'Name body-building foods', 'Name protective foods like fruits and vegetables']),
            ls('Food groups we eat', 'Group foods according to the nutrients they provide.', 'Foods are grouped as energy-giving (carbohydrates), body-building (proteins) and protective (vitamins and minerals). A balanced meal has foods from different groups.', ['Classify foods into the three groups', 'Plan a simple balanced meal', 'Explain why we need water']),
          ]),
        ]),
        st('Health Practices', 'Preventing illness.', [
          ss('Keeping water and food safe', [
            ls('Keeping our water safe', 'Explain how to keep drinking water safe.', 'Safe drinking water is free from germs. Water should be boiled, filtered or treated before drinking if its safety is not known.', ['Store water in a clean covered container', 'Boil or treat water before drinking', 'Use a clean cup for drinking']),
          ]),
        ]),
      ],
    },
    {
      key: 'creative',
      name: 'Creative Activities',
      description: 'Art and craft, music, movement and drama.',
      icon: 'Palette',
      accent: 'violet',
      strands: [
        st('Art and Craft', 'Creating pictures and objects.', [
          ss('Drawing and painting', [
            ls('Drawing my home', 'Draw your home and talk about it.', 'Drawing helps us share what we see and remember. We use lines, shapes and colours to make our pictures clear.', ['Draw straight and curved lines', 'Draw a picture of your home', 'Talk about your picture']),
            ls('Making patterns with shapes', 'Create repeating patterns using local materials.', 'Patterns are made by repeating shapes, lines or colours. We can use seeds, bottle tops or cut paper to make patterns.', ['Make a repeating pattern with two shapes', 'Use local materials safely', 'Display your pattern for others']),
          ]),
        ]),
        st('Music', 'Singing and keeping rhythm.', [
          ss('Singing and rhythm', [
            ls('Singing songs in rhythm', 'Sing a simple song while keeping the beat.', 'Music has a steady beat. We can clap, tap or shake an instrument to keep the beat while singing.', ['Clap a steady beat', 'Sing a song with the class', 'Make a simple shaker from local materials']),
          ]),
        ]),
        st('Movement and Drama', 'Moving and acting.', [
          ss('Body movement', [
            ls('Moving to the beat', 'Move safely to a beat and play action games.', 'Moving to music helps us keep fit and have fun. We follow instructions and keep enough space around us.', ['Move to a slow and a fast beat', 'Follow action song instructions', 'Play safely with others']),
          ]),
        ]),
      ],
    },
    {
      key: 'religious',
      name: 'Religious Education',
      description: 'Values, living together and caring for creation.',
      icon: 'HeartHandshake',
      accent: 'amber',
      strands: [
        st('Values and Living Together', 'Respect, honesty and responsibility.', [
          ss('Caring for others', [
            ls('Respect and sharing at home and school', 'Show respect and share with others.', 'Respect means treating others the way we would like to be treated. Sharing and taking turns show respect.', ['Use polite words when asking for something', 'Take turns in games and class', 'Share learning materials with classmates']),
            ls('Telling the truth', 'Explain why telling the truth is important.', 'Telling the truth builds trust. When we make a mistake, we should admit it and try to make things right.', ['Tell the truth even when it is difficult', 'Apologise sincerely when you make a mistake', 'Keep promises you make']),
          ]),
        ]),
        st('Faith and Creation', 'Caring for the world around us.', [
          ss('Caring for creation', [
            ls('Caring for plants, animals and our environment', 'Describe ways of caring for creation.', 'The environment is a gift we should protect. Planting trees, saving water and caring for animals show responsibility.', ['Plant and care for a tree or flower', 'Use water carefully', 'Treat animals kindly']),
          ]),
        ]),
      ],
    },
  ]
}
