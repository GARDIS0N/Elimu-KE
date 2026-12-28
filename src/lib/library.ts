/* Digital library seed resources: original study guides written for this platform. */

import { RESOURCE_TYPES, isPubliclyVisible, normalizeResource } from './content'
import type { LibraryResource, ResourceLike } from './types'

const RAW_RESOURCES: ResourceLike[] = [
  {
    id: 'lib-fractions-g4',
    title: 'Fractions Study Guide',
    description: 'Understand halves, quarters, equivalent fractions and how to add fractions with the same denominator.',
    type: 'Study guide',
    levelId: 'primary',
    gradeIds: ['g4', 'g5', 'g6'],
    areaId: 'g4-math',
    areaName: 'Mathematics',
    accent: 'forest',
    icon: 'Calculator',
    readMin: 4,
    tags: ['fractions', 'maths', 'grade 4', 'primary'],
    status: 'published',
    createdAt: '2026-01-12T08:00:00.000Z',
    body: [
      {
        heading: 'What is a fraction?',
        paragraphs: [
          'A fraction describes equal parts of a whole. The number on the bottom (the denominator) tells us how many equal parts the whole is divided into. The number on top (the numerator) tells us how many of those parts we are talking about.',
        ],
        bullets: ['In 3/5, the whole is divided into 5 equal parts and we have 3 of them.', 'A half (1/2) means the whole is divided into 2 equal parts.', 'A quarter (1/4) means the whole is divided into 4 equal parts.'],
      },
      {
        heading: 'Equivalent fractions',
        paragraphs: [
          'Equivalent fractions name the same amount. Multiplying or dividing both the numerator and the denominator by the same number gives an equivalent fraction. For example, 1/2 = 2/4 = 3/6.',
          'Comparing fractions is easier when the denominators are the same. 1/2 is the same as 2/4, so 3/4 is greater than 1/2.',
        ],
      },
      {
        heading: 'Adding and subtracting fractions',
        paragraphs: [
          'When fractions have the same denominator, add or subtract only the numerators and keep the denominator the same.',
          'Example: 2/5 + 1/5 = 3/5. Example: 3/4 − 1/4 = 2/4, which simplifies to 1/2.',
        ],
        bullets: ['Never add the denominators together.', 'Always simplify your answer when possible.', 'Draw a diagram if you get stuck — it helps you see the parts.'],
      },
      {
        heading: 'Fractions, decimals and percentages',
        paragraphs: [
          'A fraction can be written as a decimal by dividing the numerator by the denominator: 1/4 = 1 ÷ 4 = 0.25. A percentage is a fraction out of 100, so 0.25 = 25%.',
        ],
        bullets: ['1/2 = 0.5 = 50%', '1/4 = 0.25 = 25%', '3/4 = 0.75 = 75%', '1/5 = 0.2 = 20%'],
      },
    ],
  },
  {
    id: 'lib-photosynthesis-g5',
    title: 'Photosynthesis Revision Notes',
    description: 'How green plants make food, what they need and why photosynthesis matters for all life.',
    type: 'Revision notes',
    levelId: 'primary',
    gradeIds: ['g4', 'g5', 'g6'],
    areaId: 'g5-science',
    areaName: 'Science and Technology',
    accent: 'teal',
    icon: 'FlaskConical',
    readMin: 3,
    tags: ['photosynthesis', 'plants', 'science', 'grade 5'],
    status: 'published',
    createdAt: '2026-01-14T08:00:00.000Z',
    body: [
      {
        heading: 'The big idea',
        paragraphs: [
          'Green plants make their own food in a process called photosynthesis. The word comes from "photo" (light) and "synthesis" (putting together): putting things together using light.',
        ],
      },
      {
        heading: 'What plants need',
        paragraphs: ['Photosynthesis needs four things:'],
        bullets: ['Carbon dioxide — a gas from the air that enters the leaf through tiny openings called stomata.', 'Water — absorbed from the soil by the roots and carried up the stem.', 'Light energy — usually from the sun, trapped by the green pigment chlorophyll.', 'Chlorophyll — the green substance in chloroplasts that traps light energy.'],
      },
      {
        heading: 'What plants make',
        paragraphs: [
          'Plants make glucose (a sugar used for energy and growth) and release oxygen as a by-product. The oxygen is released into the air and is used by animals and people for breathing.',
          'Word summary: carbon dioxide + water → glucose + oxygen (using light energy and chlorophyll).',
        ],
      },
      {
        heading: 'Why it matters',
        paragraphs: [
          'Photosynthesis produces the food at the base of almost every food chain and releases the oxygen most living things need. It also removes carbon dioxide from the air.',
        ],
      },
    ],
  },
  {
    id: 'lib-cells-g7',
    title: 'Cells and Ecosystems: Quick Revision',
    description: 'Cell parts and their jobs, plus how energy moves through food chains and webs.',
    type: 'Revision notes',
    levelId: 'junior',
    gradeIds: ['g7', 'g8', 'g9'],
    areaId: 'g7-intscience',
    areaName: 'Integrated Science',
    accent: 'teal',
    icon: 'FlaskConical',
    readMin: 4,
    tags: ['cells', 'ecosystems', 'food chain', 'integrated science', 'grade 7'],
    status: 'published',
    createdAt: '2026-01-18T08:00:00.000Z',
    body: [
      {
        heading: 'The cell is the basic unit of life',
        paragraphs: [
          'Every living organism is made of one or more cells. Cells carry out all the processes of life, so understanding their structures helps us understand living things.',
        ],
        bullets: ['Nucleus — controls cell activities and contains genetic material.', 'Cell membrane — a thin flexible boundary that controls what enters and leaves the cell.', 'Cytoplasm — the jelly-like substance where most chemical reactions happen.', 'Mitochondria — release energy from food during respiration.', 'Plant cells also have a rigid cell wall of cellulose, chloroplasts for photosynthesis and a large vacuole.'],
      },
      {
        heading: 'From cells to organisms',
        paragraphs: ['Cells group together into tissues, tissues form organs, organs form organ systems, and systems work together to make an organism.'],
      },
      {
        heading: 'Food chains and food webs',
        paragraphs: [
          'A food chain shows how energy passes from one organism to another. Every food chain begins with a producer — a green plant that makes its own food using sunlight.',
          'Producers are eaten by primary consumers (herbivores), which may be eaten by secondary consumers (carnivores or omnivores). Decomposers break down dead organisms and return nutrients to the soil.',
          'A food web is several connected food chains. Removing one organism from a web can affect many others.',
        ],
        bullets: ['Producers: grass, maize, trees', 'Primary consumers: goats, cows, grasshoppers', 'Secondary consumers: lions, hawks', 'Decomposers: fungi, bacteria'],
      },
      {
        heading: 'Conserving the environment',
        paragraphs: ['Conservation means protecting ecosystems. Planting trees, recycling, controlling pollution and protecting water sources keep ecosystems healthy for people and wildlife.'],
      },
    ],
  },
  {
    id: 'lib-algebra-g7',
    title: 'Algebra Quick Revision: Expressions and Equations',
    description: 'Collect like terms, simplify expressions and solve linear equations step by step.',
    type: 'Study guide',
    levelId: 'junior',
    gradeIds: ['g7', 'g8'],
    areaId: 'g7-math',
    areaName: 'Mathematics',
    accent: 'forest',
    icon: 'Calculator',
    readMin: 4,
    tags: ['algebra', 'equations', 'like terms', 'maths', 'grade 7'],
    status: 'published',
    createdAt: '2026-01-20T08:00:00.000Z',
    body: [
      {
        heading: 'Algebraic expressions',
        paragraphs: [
          'An expression uses letters for unknown numbers. In 3a + 4b, the letter a is multiplied by 3 and b by 4. The number in front of a letter is called the coefficient.',
          'Like terms have exactly the same letters. We can simplify expressions by collecting like terms together.',
        ],
        bullets: ['3a + 2a = 5a (like terms)', '4b − b = 3b', '3a + 4b cannot be simplified because a and b are different letters', 'Simplify 3a + 4b + 2a − b by collecting: 5a + 3b'],
      },
      {
        heading: 'Solving linear equations',
        paragraphs: [
          'An equation is like a balanced scale. Whatever you do to one side you must do to the other. The aim is to get the unknown alone on one side.',
          'Example: Solve 2x + 3 = 11.',
        ],
        bullets: ['Step 1: Subtract 3 from both sides: 2x = 8', 'Step 2: Divide both sides by 2: x = 4', 'Step 3: Check: 2 × 4 + 3 = 11 ✓'],
      },
      {
        heading: 'Integers and percentages',
        paragraphs: [
          'Integers include positive numbers, zero and negative numbers. On a number line, adding moves right and subtracting moves left. −5 + 8 = 3.',
          'Percentages compare quantities out of 100. To change a percentage to a decimal, divide by 100: 25% = 0.25, 50% = 0.5.',
        ],
      },
      {
        heading: 'Common mistakes to avoid',
        paragraphs: ['Watch out for these traps in exams:'],
        bullets: ['Adding unlike terms, such as 3a + 4b = 7ab — wrong!', 'Forgetting to divide every term when dividing an equation.', 'Ignoring minus signs in front of terms.', 'Not checking the answer by substituting it back.'],
      },
    ],
  },
  {
    id: 'lib-kiswahili-salamu',
    title: 'Kiswahili Msamiati na Salamu',
    description: 'Salamu za kiswahili, msamiati wa shule na jinsi ya kujitambulisha kwa sentensi sahihi.',
    type: 'Study guide',
    levelId: 'primary',
    gradeIds: ['g4', 'g5', 'g6'],
    areaId: 'g4-kiswahili',
    areaName: 'Kiswahili',
    accent: 'orange',
    icon: 'Languages',
    readMin: 3,
    tags: ['kiswahili', 'salamu', 'msamiati', 'grade 4'],
    status: 'published',
    createdAt: '2026-01-22T08:00:00.000Z',
    body: [
      {
        heading: 'Salamu za Kiswahili',
        paragraphs: ['Salamu hutumika tunapokutana au tunapoagana na watu. Salamu nzuri hujenga heshima na upendo.'],
        bullets: ['Habari yako? — nzuri, asante', 'Shikamoo — Marahaba (kwa mzee au mtu mwenye heshima)', 'Habari za asubuhi / mchana / jioni', 'Kwaheri / Tutaonana — wakati wa kuagana'],
      },
      {
        heading: 'Kujitambulisha',
        paragraphs: ['Tunapojitambulisha, tunasema jina letu, umri wetu, darasa letu na mahali tunakoishi.'],
        bullets: ['Jina langu ni Amina.', 'Nina miaka kumi.', 'Mimi ni mwanafunzi wa Gredi ya Nne.', 'Ninaishi Nakuru.'],
      },
      {
        heading: 'Msamiati wa shule',
        paragraphs: ['Maneno haya yanatumika kila siku shuleni:'],
        bullets: ['Shule — school', 'Mwalimu — teacher', 'Mwanafunzi — pupil / learner', 'Kitabu — book', 'Dawati — desk', 'Rafiki — friend', 'Darasa — class / classroom'],
      },
      {
        heading: 'Sentensi za mazoezi',
        paragraphs: ['Jaribu kuandika sentensi hizi kwa kutumia maneno mapya: "Rafiki yangu anaitwa Brian. Yeye ni mwanafunzi wa Gredi ya Nne. Tunatumia kitabu cha Kiswahili darasani."'],
      },
    ],
  },
  {
    id: 'lib-digestion-g10',
    title: 'Human Digestive System Summary',
    description: 'Organs, enzymes, absorption in the ileum and lifestyle tips for a healthy gut.',
    type: 'Revision notes',
    levelId: 'senior',
    gradeIds: ['g10', 'g11', 'g12'],
    areaId: 'g10-biology',
    areaName: 'Biology',
    accent: 'forest',
    icon: 'Dna',
    readMin: 5,
    tags: ['digestion', 'enzymes', 'nutrition', 'biology', 'grade 10'],
    status: 'published',
    createdAt: '2026-01-24T08:00:00.000Z',
    body: [
      {
        heading: 'The digestive journey',
        paragraphs: [
          'Digestion breaks large, insoluble food molecules into small, soluble ones that can be absorbed into the blood. It starts in the mouth and continues through the alimentary canal.',
        ],
        bullets: ['Mouth — teeth chew food; salivary amylase begins starch digestion.', 'Oesophagus — pushes food to the stomach by peristalsis.', 'Stomach — hydrochloric acid kills bacteria and pepsin begins protein digestion.', 'Small intestine (duodenum and ileum) — main site of digestion and absorption. Bile from the liver emulsifies fats; pancreatic enzymes digest starch, proteins and fats.', 'Large intestine — absorbs water and salts; forms faeces which are egested.'],
      },
      {
        heading: 'Key enzymes',
        paragraphs: ['Enzymes are biological catalysts. Each enzyme works on a specific substrate.'],
        bullets: ['Amylase (salivary and pancreatic) — starch → maltose', 'Pepsin (stomach) — proteins → peptides', 'Trypsin (pancreas) — peptides → amino acids', 'Lipase (pancreas) — fats → fatty acids and glycerol', 'Maltase (small intestine) — maltose → glucose'],
      },
      {
        heading: 'Absorption in the ileum',
        paragraphs: [
          'The ileum is adapted for absorption in several ways: it is long and highly folded with villi and microvilli to increase surface area; its walls are thin (one cell thick) for a short diffusion distance; it has a rich blood supply to carry away absorbed food; and each villus contains a lacteal to absorb fats.',
        ],
      },
      {
        heading: 'Healthy habits',
        paragraphs: ['A balanced diet, plenty of water, fibre, regular meals and moderate exercise support good digestion. Avoid excess sugar, salt and ultra-processed foods.'],
      },
    ],
  },
  {
    id: 'lib-motion-g10',
    title: 'Forces and Motion: Formula Sheet',
    description: 'Equations of motion, Newton\'s laws, work, energy and power with worked examples.',
    type: 'Revision notes',
    levelId: 'senior',
    gradeIds: ['g10', 'g11', 'g12'],
    areaId: 'g10-physics',
    areaName: 'Physics',
    accent: 'sky',
    icon: 'Atom',
    readMin: 4,
    tags: ['forces', 'motion', 'physics', 'formula', 'grade 10'],
    status: 'published',
    createdAt: '2026-01-26T08:00:00.000Z',
    body: [
      {
        heading: 'Equations of uniformly accelerated motion',
        paragraphs: ['Use these equations when acceleration is constant. Define positive direction first and keep signs consistent.'],
        bullets: ['v = u + at', 's = ut + ½at²', 'v² = u² + 2as', 's = ((u + v)/2) × t', 'Where u = initial velocity, v = final velocity, a = acceleration, t = time, s = displacement.'],
      },
      {
        heading: 'Newton\'s laws of motion',
        paragraphs: ['Newton\'s laws explain how forces change motion.'],
        bullets: ['First law (inertia): an object stays at rest or moves at constant velocity unless acted on by a resultant force.', 'Second law: resultant force = mass × acceleration (F = ma).', 'Third law: for every action there is an equal and opposite reaction.'],
      },
      {
        heading: 'Work, energy and power',
        paragraphs: ['Work is done when a force moves an object in the direction of the force. Energy is the ability to do work, measured in joules (J).'],
        bullets: ['W = Fs (force × distance in the direction of the force)', 'Kinetic energy: KE = ½mv²', 'Gravitational potential energy: PE = mgh', 'Power: P = W/t = Fv (measured in watts)', 'Conservation of energy: energy is transformed but not created or destroyed.'],
      },
      {
        heading: 'Worked example',
        paragraphs: ['A 2 kg object accelerates from rest to 5 m/s. Find its kinetic energy. KE = ½ × 2 × 5² = 25 J. Notice that doubling speed from 5 m/s to 10 m/s would increase KE four times to 100 J, because KE depends on v².'],
      },
    ],
  },
  {
    id: 'lib-compsci-binary',
    title: 'Binary, Logic and Algorithms Starter',
    description: 'Convert between binary and decimal, read flowchart symbols and understand input–process–output.',
    type: 'Study guide',
    levelId: 'senior',
    gradeIds: ['g10', 'g11', 'g12'],
    areaId: 'g10-compsci',
    areaName: 'Computer Studies',
    accent: 'violet',
    icon: 'Laptop',
    readMin: 4,
    tags: ['binary', 'algorithms', 'flowcharts', 'computer studies', 'grade 10'],
    status: 'published',
    createdAt: '2026-01-28T08:00:00.000Z',
    body: [
      {
        heading: 'Binary numbers',
        paragraphs: [
          'Computers use binary (base 2) because electronic circuits have two clear states: on (1) and off (0). Each binary digit is called a bit.',
          'To convert binary to decimal, multiply each digit by its place value: 1, 2, 4, 8, 16, 32 … from right to left.',
        ],
        bullets: ['1010₂ = 8 + 0 + 2 + 0 = 10₁₀', '1101₂ = 8 + 4 + 0 + 1 = 13₁₀', 'To convert decimal to binary, repeatedly divide by 2 and read remainders from bottom to top.'],
      },
      {
        heading: 'Algorithms',
        paragraphs: [
          'An algorithm is a clear, finite list of steps for solving a problem. A good algorithm is unambiguous, has a defined start and end, and produces the correct result for every valid input.',
          'Most programs follow the input–process–output model: take data in, work on it, then display or store the result.',
        ],
      },
      {
        heading: 'Flowchart symbols',
        paragraphs: ['Flowcharts show algorithms visually using standard shapes:'],
        bullets: ['Oval — start or end', 'Rectangle — process or instruction', 'Diamond — decision (yes/no branch)', 'Parallelogram — input or output', 'Arrow — direction of flow'],
      },
      {
        heading: 'Sequence, selection and iteration',
        paragraphs: [
          'Programs are built from three control structures: sequence (steps in order), selection (if/else decisions) and iteration (loops that repeat steps). Choosing the right structure makes a program easier to read and debug.',
        ],
      },
    ],
  },
  {
    id: 'lib-senior-pathways',
    title: 'Choosing Your Senior School Pathway',
    description: 'A practical guide for Grade 9 learners and parents on Senior School pathways, interests and questions to ask.',
    type: 'Career guide',
    levelId: 'junior',
    gradeIds: ['g7', 'g8', 'g9'],
    areaName: 'Careers',
    accent: 'violet',
    icon: 'Compass',
    readMin: 5,
    tags: ['senior school', 'pathways', 'career', 'grade 9', 'parents'],
    status: 'published',
    createdAt: '2026-02-02T08:00:00.000Z',
    body: [
      {
        heading: 'What are Senior School pathways?',
        paragraphs: [
          'Under Kenya\'s Competency-Based Curriculum, learners move into Senior School after Grade 9. Senior School is organised around pathways so that learning connects to learners\' interests, strengths and career goals.',
        ],
        bullets: ['STEM — Science, Technology, Engineering and Mathematics', 'Social Sciences — humanities, languages, business and economics', 'Arts & Sports Science — creative arts, music, film, literature and sport', 'TVET — technical and vocational education and training'],
      },
      {
        heading: 'Know yourself first',
        paragraphs: ['Think about what you enjoy, what you are good at and what kind of work excites you.'],
        bullets: ['Which subjects do you look forward to?', 'What do you like doing outside class — drawing, coding, debating, building, caring for animals, sports?', 'What problems in your community would you like to help solve?', 'What are your strengths — numbers, writing, hands-on work, leading, listening?'],
      },
      {
        heading: 'Ask these questions before choosing',
        paragraphs: ['Talk to your teachers, parents/guardians and older learners. Ask:'],
        bullets: ['Which subjects are required for the careers I am curious about?', 'Which schools near me offer the pathway I am considering?', 'What are the entry requirements for university or TVET courses later?', 'Can I change pathway if my interests change? (Ask your school for guidance.)'],
      },
      {
        heading: 'TVET is a strong choice',
        paragraphs: ['TVET develops practical, job-ready skills in trades such as automotive technology, electrical installation, building and construction, hospitality and more. TVET graduates can work, start businesses or continue to higher diplomas and degrees.'],
      },
      {
        heading: 'Remember',
        paragraphs: ['Pathway choices should be based on your strengths and interests, not on what friends choose. Requirements differ by school and year — confirm details with your school and official KICD/CBC guidance.'],
      },
    ],
  },
  {
    id: 'lib-kicd-content-note',
    title: 'About Official KICD Curriculum Designs',
    description: 'What this platform includes, what it does not include yet, and how administrators can add verified official curriculum content.',
    type: 'Curriculum design',
    levelId: 'senior',
    gradeIds: ['g10', 'g11', 'g12'],
    areaName: 'For administrators and teachers',
    accent: 'golden',
    icon: 'GraduationCap',
    readMin: 2,
    tags: ['kicd', 'curriculum', 'curriculum design', 'admin', 'teachers'],
    status: 'published',
    createdAt: '2026-02-05T08:00:00.000Z',
    body: [
      {
        heading: 'What is included here',
        paragraphs: [
          'This platform organises learning by the Kenyan CBC/CBE structure: Education Level → Grade → Learning Area → Strand → Sub-strand → Topic → Lesson. The lesson notes, quizzes and library guides currently in the platform are original demonstration content written to exercise every feature.',
          'They are not official KICD curriculum designs and do not claim to describe official learning outcomes or assessment requirements.',
        ],
      },
      {
        heading: 'Adding official content',
        paragraphs: [
          'Administrators can add new learning areas and strands from the Admin → Curriculum page. Strands and topics added there appear immediately in the Learning Hub for the selected grade.',
          'Learning materials, videos, PDFs and diagrams are managed in Admin → Content Studio, where every resource records its source, author, licence, curriculum strand and review status. Official KICD curriculum designs can be attached as PDFs or recorded as curriculum references; class lessons can be drafted with the AI Lesson Generator and approved by a reviewer.',
          'To fully roll out the official curriculum, import the verified KICD curriculum designs (learning areas, strands, sub-strands, suggested learning experiences, key inquiry questions and assessment rubrics) and replace or supplement the demonstration content.',
        ],
      },
      {
        heading: 'Where to find official designs',
        paragraphs: ['Official curriculum designs and basic education guidance are published by the Kenya Institute of Curriculum Development (KICD). Always use the latest approved versions from KICD or your school.'],
      },
    ],
  },
]

export const BASE_RESOURCES: LibraryResource[] = RAW_RESOURCES.map((resource) => normalizeResource(resource))

/** Kept for older imports; the full list now lives in `@/lib/content`. */
export const RESOURCE_TYPE_OPTIONS = RESOURCE_TYPES

export function resourceCountForArea(resources: LibraryResource[], areaId: string): number {
  return resources.filter((resource) => resource.areaId === areaId && isPubliclyVisible(resource)).length
}
