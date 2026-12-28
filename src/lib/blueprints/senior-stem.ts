/* Blueprints: Senior School core + STEM pathway (Grade 10–12). Sample content. */

import { ls, ss, st, type StrandSpec, type SubjectSpec } from '../curriculum-kit'

function mathStrands(g: 10 | 11 | 12): StrandSpec[] {
  if (g === 10) {
    return [
      st('Algebra', 'Quadratics, functions and graphs.', [
        ss('Quadratics and functions', [
          ls('Factorising and solving quadratic equations', 'Solve quadratic equations by factorising, completing the square and using the formula.', 'A quadratic equation has the form ax² + bx + c = 0. It can have two, one or no real roots depending on the discriminant.', ['Factorise simple quadratic expressions', 'Solve quadratic equations by factorisation', 'Use the quadratic formula x = (−b ± √(b² − 4ac)) / 2a'], { example: { prompt: 'Solve x² − 5x + 6 = 0.', steps: ['Factorise: (x − 2)(x − 3) = 0', 'Either x − 2 = 0 or x − 3 = 0', 'So x = 2 or x = 3'] } }),
          ls('Functions, domain and range', 'Describe functions using notation, domain and range.', 'A function maps each input to exactly one output. The domain is the set of allowed inputs and the range is the set of outputs.', ['Use f(x) notation', 'Find the domain and range of simple functions', 'Sketch linear and quadratic graphs']),
        ]),
      ]),
      st('Trigonometry', 'Ratios, identities and equations.', [
        ss('Trigonometric ratios', [
          ls('Sine, cosine and tangent ratios', 'Apply trigonometric ratios in right-angled triangles.', 'In a right-angled triangle, sine = opposite/hypotenuse, cosine = adjacent/hypotenuse and tangent = opposite/adjacent.', ['Identify opposite, adjacent and hypotenuse sides', 'Use SOH-CAH-TOA to find missing sides', 'Solve right-angled triangle problems in real contexts'], { tryIt: { question: 'In a right triangle, opposite = 3 and adjacent = 4. What is tan θ?', answer: '3/4 or 0.75' } }),
          ls('Trigonometric identities and equations', 'Use basic identities to simplify expressions and solve simple equations.', 'The identity sin²θ + cos²θ = 1 links sine and cosine of the same angle. Trigonometric equations often have more than one solution in a given range.', ['Use sin²θ + cos²θ = 1', 'Solve simple equations such as sin θ = 0.5 for 0° ≤ θ ≤ 360°', 'Work with angles in degrees']),
        ]),
      ]),
      st('Vectors and Geometry', 'Vectors in two dimensions.', [
        ss('Vectors', [
          ls('Vector addition and scalar multiplication', 'Add vectors and multiply them by scalars.', 'A vector has both magnitude and direction. Vectors can be represented as column vectors and added component by component.', ['Represent vectors as column vectors', 'Add and subtract vectors', 'Find the magnitude of a vector']),
          ls('Position vectors and midpoints', 'Use position vectors to find midpoints and ratios.', 'A position vector gives the location of a point relative to the origin. The midpoint of AB has position vector ½(a + b).', ['Write position vectors', 'Find a midpoint using position vectors', 'Divide a line in a given ratio']),
        ]),
      ]),
      st('Statistics and Probability', 'Describing data and chance.', [
        ss('Data and probability', [
          ls('Measures of central tendency and spread', 'Calculate and interpret mean, median, mode and range.', 'The mean is the sum of values divided by their number, the median is the middle value and the mode is the most frequent value. Range measures spread.', ['Calculate mean, median and mode for grouped data', 'Estimate the median from a cumulative frequency curve', 'Interpret measures of spread']),
          ls('Probability rules', 'Apply basic probability rules and tree diagrams.', 'For mutually exclusive events P(A or B) = P(A) + P(B). For independent events P(A and B) = P(A) × P(B).', ['Use the addition rule for mutually exclusive events', 'Use tree diagrams for combined events', 'Find probability of complementary events']),
        ]),
      ]),
    ]
  }

  if (g === 11) {
    return [
      st('Sequences and Series', 'Arithmetic and geometric progressions.', [
        ss('Progressions', [
          ls('Arithmetic and geometric sequences', 'Find terms and sums of arithmetic and geometric sequences.', 'An arithmetic sequence has a constant difference d, while a geometric sequence has a constant ratio r.', ['Use the nth term formula for an arithmetic sequence', 'Find the sum of an arithmetic series', 'Use the nth term and sum formulas for a geometric series']),
          ls('Binomial expansion', 'Expand binomial expressions using Pascal\'s triangle and the binomial theorem.', 'The binomial theorem expands (a + b)ⁿ using coefficients from Pascal\'s triangle or combinations.', ['Use Pascal\'s triangle for small powers', 'Find a specific term in a binomial expansion', 'Use the general term formula']),
        ]),
      ]),
      st('Matrices and Transformations', 'Matrices and geometric transformations.', [
        ss('Matrices', [
          ls('Matrix operations and determinants', 'Add, multiply and find the determinant and inverse of 2×2 matrices.', 'Matrices are rectangular arrays of numbers. The determinant of a 2×2 matrix helps decide whether an inverse exists.', ['Add and multiply 2×2 matrices', 'Find the determinant of a 2×2 matrix', 'Find the inverse of a 2×2 matrix']),
          ls('Transformations on the coordinate plane', 'Describe translations, rotations, reflections and enlargements.', 'Transformations move or resize shapes on a plane. Matrices can represent rotations, reflections and enlargements about the origin.', ['Describe a translation using a vector', 'Find the image of a point under a rotation', 'Use a matrix to represent a transformation']),
        ]),
      ]),
      st('Calculus: Differentiation', 'Rates of change and tangents.', [
        ss('Introduction to differentiation', [
          ls('Derivatives from first principles', 'Find derivatives from first principles and using the power rule.', 'The derivative measures the rate of change of a function. For y = xⁿ, dy/dx = n·x^(n−1).', ['Find the gradient of a curve at a point', 'Use the power rule', 'Differentiate simple polynomials']),
          ls('Applications of differentiation', 'Use differentiation to find gradients, maxima, minima and rates of change.', 'Stationary points occur where the gradient is zero. The second derivative helps identify maximum or minimum points.', ['Find stationary points', 'Determine whether a point is a maximum or minimum', 'Solve simple rate-of-change problems'], { tryIt: { question: 'Differentiate y = 3x² + 2x.', answer: 'dy/dx = 6x + 2' } }),
        ]),
      ]),
      st('Statistics', 'Counting and distributions.', [
        ss('Counting principles', [
          ls('Permutations and combinations', 'Use permutation and combination formulas to count arrangements.', 'Permutations count ordered arrangements, while combinations count selections where order does not matter.', ['Use nPr for arrangements', 'Use nCr for selections', 'Solve word problems using counting principles']),
          ls('Probability distributions', 'Work with binomial probability in simple cases.', 'A binomial distribution describes the number of successes in a fixed number of independent trials, each with the same probability of success.', ['Identify a binomial situation', 'Calculate probabilities using the binomial formula', 'Find the mean of a binomial distribution']),
        ]),
      ]),
    ]
  }

  return [
    st('Calculus: Integration', 'Antiderivatives and areas.', [
      ss('Integration', [
        ls('Indefinite and definite integrals', 'Integrate simple polynomials and evaluate definite integrals.', 'Integration is the reverse of differentiation. The definite integral of a positive function gives the area between its curve and the x-axis.', ['Integrate xⁿ for n ≠ −1', 'Evaluate definite integrals', 'Find the area under a curve between two x-values']),
        ls('Applications of integration', 'Use integration to find areas and volumes of simple solids.', 'Integration can find areas between curves and volumes of solids of revolution.', ['Find the area between a curve and a line', 'Set up an integral for a volume of revolution', 'Interpret an area as a practical quantity']),
      ]),
    ]),
    st('Linear Programming', 'Optimisation with inequalities.', [
      ss('Inequalities and optimisation', [
        ls('Formulating linear inequalities', 'Form inequalities from real-life constraints and graph feasible regions.', 'Linear programming finds the best outcome, such as maximum profit, subject to constraints written as inequalities.', ['Write constraints as inequalities', 'Graph the feasible region', 'Test points to shade the required region']),
        ls('Objective functions and optimal solutions', 'Find optimal solutions using corner points of the feasible region.', 'The optimum of a linear objective function occurs at a vertex (corner point) of the feasible region.', ['Write the objective function', 'Evaluate it at each corner point', 'Interpret the optimal solution in context']),
      ]),
    ]),
    st('Advanced Statistics', 'Distributions and decision making.', [
      ss('Distributions', [
        ls('The normal distribution', 'Use properties of the normal distribution to estimate probabilities.', 'The normal distribution is a symmetric bell-shaped curve. About 68% of values lie within one standard deviation of the mean and about 95% within two.', ['Sketch a normal curve', 'Use the empirical rule', 'Estimate probabilities using z-scores and tables']),
        ls('Correlation and regression', 'Measure correlation and fit a line of best fit.', 'Correlation describes the strength and direction of a relationship between two variables. Regression finds the line that best fits the data.', ['Calculate Pearson\'s correlation coefficient', 'Plot a scatter diagram', 'Interpret the gradient and intercept of a regression line']),
      ]),
    ]),
    st('Financial Mathematics', 'Money, interest and investment.', [
      ss('Interest and loans', [
        ls('Simple and compound interest', 'Calculate simple and compound interest and related quantities.', 'Simple interest is calculated on the principal only, while compound interest earns interest on interest.', ['Use I = PRT/100 for simple interest', 'Use A = P(1 + r)ⁿ for compound interest', 'Compare simple and compound growth']),
        ls('Annuities, loans and depreciation', 'Apply financial formulas to savings, loans and depreciation.', 'Annuities are regular payments or receipts. Depreciation is the loss in value of an asset over time.', ['Calculate monthly loan repayments using a formula or table', 'Compare reducing balance and straight-line depreciation', 'Make informed personal finance decisions']),
      ]),
    ]),
  ]
}

function physicsStrands(g: 10 | 11 | 12): StrandSpec[] {
  if (g === 10) {
    return [
      st('Mechanics', 'Measurement, motion, forces and energy.', [
        ss('Measurement and motion', [
          ls('Units, scalars and vectors', 'Use SI units and distinguish scalars from vectors.', 'Physical quantities are measured using standard SI units. Scalars have magnitude only, while vectors have both magnitude and direction.', ['State SI units for common quantities', 'Convert between units', 'Classify quantities as scalars or vectors']),
          ls('Distance, speed and acceleration', 'Describe motion using equations of uniformly accelerated motion.', 'Speed is distance per unit time. Acceleration is the change in velocity per unit time, and equations of motion relate velocity, acceleration, time and displacement.', ['Use v = u + at', 'Use s = ut + ½at²', 'Solve problems on motion under constant acceleration'], { tryIt: { question: 'A car accelerates from rest at 2 m/s² for 5 s. What is its final velocity?', answer: 'v = u + at = 0 + 2 × 5 = 10 m/s' } }),
        ]),
        ss('Forces and energy', [
          ls('Newton\'s laws of motion', 'State and apply Newton\'s three laws of motion.', 'Newton\'s first law describes inertia, the second law gives F = ma and the third law states that action and reaction are equal and opposite.', ['Explain inertia with examples', 'Apply F = ma to solve problems', 'Identify action–reaction pairs']),
          ls('Work, energy and power', 'Calculate work, kinetic energy, potential energy and power.', 'Work is force multiplied by distance moved in the direction of the force. Energy cannot be created or destroyed, only transformed.', ['Use W = Fs', 'Use KE = ½mv² and PE = mgh', 'Use P = W/t and solve conservation of energy problems']),
        ]),
      ]),
      st('Heat', 'Heat transfer and thermal quantities.', [
        ss('Heat and temperature', [
          ls('Heat transfer: conduction, convection and radiation', 'Describe the three modes of heat transfer.', 'Conduction transfers heat through solids, convection through fluids by movement of particles, and radiation through electromagnetic waves without a medium.', ['Give examples of conduction, convection and radiation', 'Explain how insulators reduce heat loss', 'Describe applications such as a vacuum flask']),
          ls('Specific heat capacity and latent heat', 'Use the heat equation and latent heat in calculations.', 'Specific heat capacity is the heat needed to raise the temperature of 1 kg of a substance by 1 K. Latent heat is the heat absorbed or released during a change of state without a temperature change.', ['Use Q = mcΔT', 'Use Q = mL for melting and vaporising', 'Explain cooling curves using latent heat']),
        ]),
      ]),
    ]
  }
  if (g === 11) {
    return [
      st('Electricity and Magnetism', 'Current electricity and magnetic effects.', [
        ss('Current electricity', [
          ls('Current, voltage and resistance', 'Define current, voltage and resistance and apply Ohm\'s law.', 'Current is the rate of flow of charge, voltage is the energy transferred per unit charge and resistance opposes current flow.', ['Use I = Q/t', 'Apply V = IR', 'Describe factors affecting resistance of a conductor']),
          ls('Resistor networks and electrical power', 'Calculate equivalent resistance and power in circuits.', 'Resistors in series add directly; for parallel resistors the reciprocals add. Electrical power is given by P = VI = I²R.', ['Find equivalent resistance in series and parallel', 'Calculate power dissipated in a resistor', 'Solve circuit problems with mixed networks']),
        ]),
        ss('Magnetism', [
          ls('Magnets and magnetic fields', 'Describe magnetic fields and their effects.', 'Magnetic fields are regions where a magnetic force acts. Like poles repel and unlike poles attract.', ['Plot magnetic field lines with a plotting compass', 'Describe the motor effect', 'Explain how electromagnets are used in devices']),
        ]),
      ]),
      st('Waves', 'Wave motion, light and sound.', [
        ss('Wave properties', [
          ls('Wave properties and the wave equation', 'Describe transverse and longitudinal waves and apply v = fλ.', 'Waves transfer energy without transferring matter. Frequency is the number of waves per second and wavelength is the distance between successive crests.', ['Distinguish transverse and longitudinal waves', 'Use v = fλ', 'Describe reflection, refraction and diffraction of waves']),
        ]),
        ss('Light and sound', [
          ls('Reflection, refraction and lenses', 'Apply the laws of reflection and refraction and describe lenses.', 'Light reflects at equal angles and bends when it passes from one medium to another. Lenses form images by refracting light.', ['Draw ray diagrams for plane mirrors and lenses', 'Use Snell\'s law for simple problems', 'Describe image formation by convex and concave lenses']),
          ls('Sound waves and their properties', 'Describe how sound is produced, travels and is perceived.', 'Sound is a longitudinal wave produced by vibrating objects. It travels fastest in solids and cannot travel through a vacuum.', ['Relate pitch to frequency and loudness to amplitude', 'Explain echoes and their uses', 'Calculate speed of sound from echo problems']),
        ]),
      ]),
    ]
  }
  return [
    st('Electronics', 'Semiconductors and logic.', [
      ss('Semiconductor devices', [
        ls('Diodes and transistors as switches', 'Describe how diodes and transistors work in simple circuits.', 'A diode conducts in one direction only. A transistor can work as a switch or amplifier when properly biased.', ['Identify diode and transistor symbols', 'Explain half-wave rectification using a diode', 'Describe a transistor switching circuit']),
        ls('Logic gates and truth tables', 'Construct truth tables for basic logic gates.', 'Logic gates process binary inputs (0 and 1). Common gates are AND, OR and NOT.', ['Write truth tables for AND, OR and NOT gates', 'Combine gates for simple logic expressions', 'Recognise logic gates in circuit diagrams']),
      ]),
    ]),
    st('Modern Physics', 'Atoms, nuclei and radioactivity.', [
      ss('Nuclear physics', [
        ls('Radioactivity and half-life', 'Describe radioactive decay and solve half-life problems.', 'Unstable nuclei emit alpha, beta or gamma radiation. Half-life is the time taken for half the radioactive nuclei in a sample to decay.', ['Compare alpha, beta and gamma radiation', 'Solve half-life problems', 'State uses of radioactivity in medicine and agriculture']),
        ls('Nuclear energy and safety', 'Describe nuclear fission and fusion and safety issues.', 'Fission splits heavy nuclei and releases energy; fusion joins light nuclei. Both release large amounts of energy from small masses.', ['Explain nuclear fission with an example', 'Distinguish fission from fusion', 'Discuss safety and waste management in nuclear energy']),
      ]),
    ]),
    st('Gravity and Circular Motion', 'Circular motion and gravitation.', [
      ss('Circular motion and fields', [
        ls('Circular motion and centripetal force', 'Describe circular motion and apply centripetal force concepts.', 'An object moving in a circle at constant speed changes direction continuously, so it experiences a centripetal force acting towards the centre.', ['Define angular velocity and period', 'Explain centripetal force with examples', 'Solve simple circular motion problems']),
        ls('Newton\'s law of universal gravitation', 'Apply the universal law of gravitation to orbital motion.', 'Every two masses attract each other with a force proportional to the product of their masses and inversely proportional to the square of their distance.', ['State the law of gravitation', 'Describe how satellites stay in orbit', 'Calculate gravitational force between two masses']),
      ]),
    ]),
  ]
}

function chemistryStrands(g: 10 | 11 | 12): StrandSpec[] {
  if (g === 10) {
    return [
      st('Atomic Structure and the Periodic Table', 'Atoms, electrons and periodic trends.', [
        ss('Atoms and the periodic table', [
          ls('Atomic structure and electron arrangement', 'Describe the structure of the atom and write electron arrangements.', 'An atom has a nucleus containing protons and neutrons, with electrons in shells around it. Electrons fill shells in a regular order.', ['Identify atomic number and mass number', 'Write electron arrangements for elements with atomic number 1–20', 'Define isotopes']),
          ls('The periodic table and trends', 'Relate position in the periodic table to properties and trends.', 'Elements are arranged by increasing atomic number. Groups have similar chemical properties and periods show trends across the table.', ['Identify groups and periods', 'Describe trends in reactivity down Group I and Group VII', 'Explain why noble gases are unreactive']),
        ]),
      ]),
      st('Chemical Bonding', 'How atoms join together.', [
        ss('Bonding', [
          ls('Ionic, covalent and metallic bonding', 'Explain types of bonding in terms of electrons.', 'Ionic bonding involves transfer of electrons from metals to non-metals. Covalent bonding involves sharing electrons between non-metals, while metals have a sea of delocalised electrons.', ['Explain the formation of ions', 'Draw dot-and-cross diagrams for simple covalent molecules', 'Relate bonding type to physical properties']),
          ls('Structures and properties', 'Relate giant and simple structures to melting point and conductivity.', 'Giant ionic lattices have high melting points, simple molecular substances have low melting points, and giant covalent structures like diamond are very hard.', ['Compare melting points of ionic and covalent substances', 'Explain why graphite conducts electricity', 'Predict properties from structure']),
        ]),
      ]),
      st('Laboratory Safety and Methods', 'Working accurately and safely in the laboratory.', [
        ss('Experimental techniques', [
          ls('Laboratory safety and basic apparatus', 'Identify apparatus and observe safety rules.', 'The laboratory is a place for careful investigation. We follow safety rules, handle apparatus properly and report accidents immediately.', ['Name common laboratory apparatus and their uses', 'State five safety rules in the laboratory', 'Describe how to heat a test tube safely']),
          ls('Separation and purification techniques', 'Choose and describe suitable separation techniques.', 'Filtration, crystallisation, simple and fractional distillation, and chromatography separate mixtures based on different physical properties.', ['Distinguish simple and fractional distillation', 'Explain how paper chromatography separates inks', 'Draw a labelled apparatus for filtration']),
        ]),
      ]),
    ]
  }
  if (g === 11) {
    return [
      st('The Mole and Stoichiometry', 'Moles, concentration and calculations.', [
        ss('Mole concept', [
          ls('The mole and Avogadro constant', 'Use the mole to relate mass, particles and gas volume.', 'One mole of any substance contains 6.02 × 10²³ particles. The molar mass is the mass of one mole in grams.', ['Use n = m/M', 'Convert between moles and number of particles', 'Use molar gas volume at standard conditions'], { tryIt: { question: 'How many moles are in 36 g of water (M = 18 g/mol)?', answer: 'n = 36/18 = 2 moles' } }),
          ls('Stoichiometric calculations', 'Solve calculations based on balanced chemical equations.', 'A balanced equation shows the mole ratio in which reactants combine. The ratios allow us to calculate masses or volumes of substances involved.', ['Balance simple chemical equations', 'Use mole ratios in calculations', 'Find limiting and excess reactants in simple cases']),
        ]),
        ss('Solutions and titration', [
          ls('Concentration and simple titrations', 'Calculate concentration and use titration results.', 'Concentration is the amount of solute per given volume of solution, often in mol/dm³. Titration uses a known concentration to find an unknown one.', ['Use n = cV', 'Describe a simple acid–base titration with a suitable indicator', 'Calculate unknown concentration from titration data']),
        ]),
      ]),
      st('Acids, Bases and Salts', 'pH, neutralisation and salts.', [
        ss('Acids and bases', [
          ls('pH and neutralisation', 'Explain the pH scale and neutralisation reactions.', 'pH measures the acidity or alkalinity of a solution on a scale from 0 to 14. Acids and bases react to form salt and water in neutralisation.', ['Relate pH values to acidity and alkalinity', 'Write equations for neutralisation reactions', 'Describe uses of neutralisation in everyday life']),
          ls('Preparation of salts', 'Describe methods of preparing soluble and insoluble salts.', 'Salts can be prepared by reacting acids with metals, bases, carbonates or reacting solutions. Insoluble salts are made by precipitation.', ['Choose a method to prepare a named salt', 'Describe how to obtain crystals from solution', 'Write a word equation for salt preparation']),
        ]),
      ]),
      st('Organic Chemistry: Hydrocarbons', 'Alkanes, alkenes and alkynes.', [
        ss('Hydrocarbons', [
          ls('Alkanes, alkenes and alkynes', 'Describe the first members and general properties of hydrocarbons.', 'Hydrocarbons contain only carbon and hydrogen. Alkanes are saturated with single bonds, alkenes have a C=C double bond and alkynes a C≡C triple bond.', ['Name the first four alkanes and alkenes', 'Draw displayed structures', 'Distinguish alkanes from alkenes using bromine water']),
          ls('Uses and fuels of hydrocarbons', 'Describe uses of petroleum fractions and environmental effects.', 'Crude oil is separated into useful fractions by fractional distillation. Burning fuels releases carbon dioxide and can cause pollution.', ['Name fractions from a distillation column', 'Describe environmental effects of burning fuels', 'Suggest ways to reduce fuel pollution']),
        ]),
      ]),
    ]
  }
  return [
    st('Energetics, Rates and Equilibrium', 'Enthalpy, speed and reversible reactions.', [
      ss('Energetics and kinetics', [
        ls('Enthalpy changes and Hess\'s law', 'Explain exothermic and endothermic reactions and apply Hess\'s law.', 'Enthalpy change is the heat absorbed or released at constant pressure. Hess\'s law states that total enthalpy change is independent of the route taken.', ['Classify reactions as exothermic or endothermic', 'Draw simple energy level diagrams', 'Apply Hess\'s law to calculate enthalpy change']),
        ls('Rates of reaction and equilibrium', 'Describe factors affecting rates and apply Le Chatelier\'s principle.', 'Reaction rate increases with temperature, concentration, surface area and catalysts. At equilibrium, forward and reverse processes occur at equal rates.', ['Explain collision theory', 'Investigate effect of a catalyst on rate', 'Predict shifts in equilibrium using Le Chatelier\'s principle']),
      ]),
    ]),
    st('Electrochemistry', 'Redox, cells and electrolysis.', [
      ss('Redox and electrolysis', [
        ls('Redox and electrolysis', 'Describe oxidation–reduction and electrolysis processes.', 'Oxidation is loss of electrons and reduction is gain of electrons. Electrolysis uses electrical energy to drive a non-spontaneous reaction.', ['Identify oxidation and reduction in equations', 'Describe electrolysis of molten salts and aqueous solutions', 'State applications of electrolysis in industry']),
        ls('Electrochemical cells', 'Explain how a simple cell produces electricity.', 'In an electrochemical cell, a spontaneous redox reaction produces an electric current. Different metals as electrodes give different cell voltages.', ['Build and test a simple cell', 'Explain the function of a salt bridge', 'Relate reactivity to cell voltage']),
      ]),
    ]),
    st('Organic Chemistry: Functional Groups', 'Alcohols, acids, esters and polymers.', [
      ss('Functional groups', [
        ls('Alcohols, carboxylic acids and esters', 'Identify functional groups and describe reactions.', 'Alcohols contain the –OH group, carboxylic acids contain –COOH and esters are formed when alcohols react with carboxylic acids.', ['Name simple alcohols and carboxylic acids', 'Describe fermentation to produce ethanol', 'Write an equation for esterification']),
        ls('Polymers and their uses', 'Describe addition and condensation polymers.', 'Polymers are large molecules made from repeating units called monomers. Addition polymers form by joining monomers without losing atoms; condensation polymers lose small molecules.', ['Define monomer and polymer', 'Give examples of natural and synthetic polymers', 'Discuss environmental effects of plastic waste and recycling']),
      ]),
    ]),
  ]
}

function biologyStrands(g: 10 | 11 | 12): StrandSpec[] {
  if (g === 10) {
    return [
      st('Cell Biology', 'Cells, tissues and transport.', [
        ss('Cells and transport', [
          ls('Cell structure and specialised cells', 'Describe cell structures and adaptations of specialised cells.', 'Cells contain organelles such as the nucleus, mitochondria and ribosomes. Specialised cells have shapes adapted to their functions.', ['Label a plant and animal cell', 'Relate red blood cell structure to function', 'Explain the role of mitochondria in respiration']),
          ls('Diffusion, osmosis and active transport', 'Explain how substances move into and out of cells.', 'Diffusion moves particles from high to low concentration. Osmosis is the movement of water across a semi-permeable membrane, and active transport uses energy to move substances against a gradient.', ['Define diffusion, osmosis and active transport', 'Explain plasmolysis and turgidity in plant cells', 'Describe an experiment to demonstrate osmosis']),
        ]),
      ]),
      st('Nutrition in Plants and Animals', 'Making and using food.', [
        ss('Photosynthesis and digestion', [
          ls('Photosynthesis', 'Describe photosynthesis and factors that affect its rate.', 'Green plants use light energy to convert carbon dioxide and water into glucose and oxygen in the presence of chlorophyll.', ['Write the word equation for photosynthesis', 'Describe the light and dark stages in simple terms', 'Explain how light intensity affects the rate'], { tryIt: { question: 'Which gas do plants take in during photosynthesis?', answer: 'Carbon dioxide' } }),
          ls('Human digestive system and enzymes', 'Describe digestion and the role of enzymes.', 'Digestion breaks large food molecules into small soluble ones. Enzymes are biological catalysts that speed up digestion.', ['Label the parts of the digestive system', 'Match enzymes to the nutrients they digest', 'Describe the role of the villi in absorption']),
        ]),
      ]),
    ]
  }
  if (g === 11) {
    return [
      st('Transport and Gaseous Exchange', 'Circulation and breathing.', [
        ss('Transport and respiration', [
          ls('The human circulatory system', 'Describe blood circulation and the structure of the heart.', 'The heart pumps blood around the body through arteries, veins and capillaries. Double circulation keeps oxygenated and deoxygenated blood separate.', ['Label the heart chambers and main vessels', 'Describe the structure and function of arteries, veins and capillaries', 'Trace the path of blood through the heart']),
          ls('Gaseous exchange in humans and plants', 'Describe gaseous exchange surfaces and ventilation.', 'Gaseous exchange occurs across thin, moist surfaces with a large area. In humans this happens in the alveoli of the lungs.', ['Describe features of alveoli that aid exchange', 'Explain how breathing movements ventilate the lungs', 'Compare gaseous exchange in leaves and lungs']),
        ]),
      ]),
      st('Excretion, Homeostasis and Coordination', 'Balance inside the body and control systems.', [
        ss('Excretion and coordination', [
          ls('The kidney and excretion', 'Describe the structure and function of the kidney.', 'The kidneys filter blood and remove urea and excess water and salts as urine. They also help regulate blood water and ion balance.', ['Label the main parts of the urinary system', 'Describe ultrafiltration and reabsorption in simple terms', 'Explain how ADH regulates water balance']),
          ls('The nervous system and reflexes', 'Describe the structure and function of the nervous system.', 'The nervous system detects stimuli and coordinates responses. A reflex action is a fast, automatic response through a reflex arc.', ['Label a motor neuron', 'Describe the reflex arc', 'Distinguish voluntary from reflex actions']),
        ]),
      ]),
    ]
  }
  return [
    st('Reproduction and Genetics', 'Inheritance and change over time.', [
      ss('Reproduction and inheritance', [
        ls('Human reproduction', 'Describe the human reproductive systems and fertilisation.', 'Reproduction produces new individuals. In humans, fertilisation occurs when a sperm fuses with an egg in the fallopian tube.', ['Label the male and female reproductive systems', 'Describe the menstrual cycle and its phases', 'Explain the role of the placenta in pregnancy']),
        ls('Mendelian genetics', 'Use genes and Punnett squares to predict inheritance.', 'Genes occur in pairs called alleles. Dominant alleles mask recessive ones, and a monohybrid cross predicts offspring ratios.', ['Define genotype and phenotype', 'Use a Punnett square for a monohybrid cross', 'Explain sex determination in humans'], { tryIt: { question: 'A heterozygous tall plant (Tt) is crossed with itself. What is the ratio of tall to short offspring?', answer: '3 tall : 1 short' } }),
        ls('Natural selection and adaptation', 'Explain how species adapt and evolve by natural selection.', 'Individuals with variations suited to their environment survive and reproduce more, passing on advantageous alleles over generations.', ['State the main ideas of natural selection', 'Give an example of adaptive features', 'Describe evidence for evolution such as fossils']),
      ]),
    ]),
    st('Ecology and Biotechnology', 'Ecosystems and applied biology.', [
      ss('Ecology and biotechnology', [
        ls('Ecosystems and energy flow', 'Describe energy flow and nutrient cycling in ecosystems.', 'Energy enters ecosystems from the sun through producers and is lost as heat at each trophic level. Nutrients are recycled by decomposers.', ['Construct food webs', 'Explain energy loss along food chains', 'Describe the carbon cycle']),
        ls('Applications of biotechnology', 'Describe uses of biotechnology in agriculture and medicine.', 'Biotechnology uses living organisms or their products to make useful goods and services, such as tissue culture, fermentation and vaccines.', ['Define biotechnology', 'Give two examples of traditional and modern biotechnology', 'Discuss benefits and ethical concerns of genetic engineering']),
      ]),
    ]),
  ]
}

function computerStrands(g: 10 | 11 | 12): StrandSpec[] {
  if (g === 10) {
    return [
      st('Computer Systems', 'Hardware, software and data.', [
        ss('Systems and data representation', [
          ls('Computer hardware and software', 'Describe the main components of a computer system.', 'A computer system has input, processing, storage and output devices. Software includes operating systems and application programs.', ['Identify input, output and storage devices', 'Distinguish system software from application software', 'Describe the role of the CPU and memory']),
          ls('Number systems and data representation', 'Convert numbers between binary, decimal and hexadecimal.', 'Computers store data in binary (0 and 1). Binary, decimal and hexadecimal number systems are closely related and used in computing.', ['Convert between binary and decimal', 'Convert between binary and hexadecimal', 'Explain how characters are represented using codes']),
        ]),
      ]),
      st('Problem Solving and Algorithms', 'Thinking like a programmer.', [
        ss('Algorithms', [
          ls('Algorithms and flowcharts', 'Represent algorithms using pseudocode and flowcharts.', 'An algorithm is a finite sequence of clear steps that solves a problem. Flowcharts show algorithms using standard symbols.', ['Write pseudocode for a simple task', 'Draw standard flowchart symbols', 'Identify logic errors in an algorithm']),
          ls('Program design basics', 'Use variables, input and output to write simple programs.', 'Programs store data in variables, take input and produce output. Good program design breaks problems into smaller parts.', ['Declare and use variables', 'Write simple input and output statements', 'Trace the output of a short program']),
        ]),
      ]),
    ]
  }
  if (g === 11) {
    return [
      st('Programming and Databases', 'Building software and storing data.', [
        ss('Programming and databases', [
          ls('Programming basics: variables, selection and loops', 'Write programs using sequence, selection and iteration.', 'Selection (if/else) allows a program to choose between paths, while loops repeat instructions until a condition is met.', ['Write an if/else statement', 'Use for and while loops', 'Trace a loop to find its output']),
          ls('Introduction to relational databases', 'Describe tables, fields, records and keys in a relational database.', 'A relational database stores data in tables linked by keys. The primary key uniquely identifies each record and foreign keys link tables.', ['Define table, field and record', 'Identify primary and foreign keys', 'Write a simple query using SELECT and WHERE']),
        ]),
      ]),
      st('Networks and the Internet', 'Connecting computers and publishing content.', [
        ss('Networking and web basics', [
          ls('Computer networks and the internet', 'Describe types of networks and how the internet works.', 'A network connects devices so they can share data. The internet is a global network that uses protocols such as TCP/IP and HTTP.', ['Distinguish LAN, WAN and MAN', 'Name common network devices', 'Describe the role of IP addresses and the web browser']),
          ls('Web technologies: HTML and CSS basics', 'Create a simple web page using HTML and CSS.', 'HTML defines the structure and content of a web page, while CSS controls its appearance. Pages are served from web servers to browsers.', ['Use basic HTML tags for headings, paragraphs and lists', 'Link a list and an image', 'Apply simple CSS styles such as colour and font size']),
        ]),
      ]),
    ]
  }
  return [
    st('Software Development and Emerging Technologies', 'Building systems and using technology responsibly.', [
      ss('Systems and security', [
        ls('System development life cycle', 'Describe the stages of developing an information system.', 'The system development life cycle guides a project from identifying a problem through design, development, testing, implementation and maintenance.', ['List the stages of the SDLC', 'Describe the purpose of testing and user training', 'Explain why maintenance is important']),
        ls('Cybersecurity and ethical computing', 'Explain common threats and safe, ethical computing practices.', 'Cyber threats include malware, phishing and unauthorised access. Strong passwords, software updates and caution with links help protect systems.', ['Identify common cyber threats', 'State safety measures against phishing and malware', 'Discuss ethical use of data and intellectual property']),
        ls('Data, AI and emerging technologies', 'Describe how data and emerging technologies are used in society.', 'Data science uses data to find patterns and support decisions. Artificial intelligence systems learn from data but must be used responsibly and fairly.', ['Explain the difference between data and information', 'Give examples of AI applications in Kenya', 'Discuss benefits and risks of AI, such as bias and privacy']),
      ]),
    ]),
  ]
}

function techStrands(g: 10 | 11 | 12): StrandSpec[] {
  if (g === 10) {
    return [
      st('Technical Drawing and Safety', 'Drawing, measuring and working safely.', [
        ss('Drawing and workshop practice', [
          ls('Drawing instruments and orthographic projection', 'Use drawing instruments to make orthographic projections.', 'Orthographic projection shows an object in several views drawn accurately using instruments. Third-angle projection is commonly used in technical drawing.', ['Use a ruler, set square and compass correctly', 'Draw the three principal views of a simple block', 'Apply correct line types and dimensions']),
          ls('Workshop safety and tool care', 'Describe safety practices and care of hand tools.', 'Keeping tools sharp, clean and correctly stored prevents accidents and makes work accurate. We always follow workshop safety rules.', ['State workshop safety rules', 'Demonstrate safe use of a hand tool', 'Make a simple tool maintenance checklist']),
        ]),
      ]),
      st('Materials and Measurement', 'Materials, measuring and marking out.', [
        ss('Materials and measurement', [
          ls('Properties of engineering materials', 'Describe properties and uses of metals, alloys and plastics.', 'Engineering materials are chosen for properties such as strength, ductility, conductivity and corrosion resistance.', ['Describe properties of mild steel, aluminium and brass', 'Choose a material for a given item and justify it', 'Explain how heat treatment or coating protects metals']),
          ls('Measurement and marking out', 'Measure and mark out accurately using engineering tools.', 'Precision measurement uses tools such as vernier callipers and micrometers. Accurate marking out is needed before cutting or drilling.', ['Use a ruler and try square for marking out', 'Describe how a micrometer is used', 'Explain why accuracy and allowances matter in manufacturing']),
        ]),
      ]),
    ]
  }
  if (g === 11) {
    return [
      st('Structures and Mechanisms', 'How structures carry loads and mechanisms move.', [
        ss('Structures and mechanisms', [
          ls('Forces in structures', 'Describe tension, compression, torsion, shear and bending.', 'Structures experience forces that stretch, squeeze, twist, shear or bend them. Good design distributes these forces safely.', ['Identify the forces acting on a simple beam or bridge', 'Explain how triangulation adds strength to a frame', 'Describe failure due to overload']),
          ls('Levers, gears and linkages', 'Explain how simple mechanisms transmit and change motion.', 'Levers, gears, pulleys and linkages change the size or direction of forces and motion. Mechanical advantage helps us assess performance.', ['Classify levers', 'Calculate velocity ratio and mechanical advantage for gears', 'Give practical examples of mechanisms in machines']),
        ]),
      ]),
      st('Energy and Machines', 'Engines and power transmission.', [
        ss('Energy and machines', [
          ls('Simple machines and mechanical advantage', 'Apply work, energy and efficiency to machines.', 'A machine makes work easier by multiplying force or changing its direction. Efficiency is useful work output divided by work input.', ['Use efficiency = (useful output ÷ input) × 100%', 'Calculate mechanical advantage of simple machines', 'Explain why machines are never 100% efficient']),
          ls('Engines and power transmission', 'Describe how engines convert energy into useful motion.', 'Internal combustion engines convert chemical energy in fuel to motion through pistons. Belts, chains and gears transmit this motion.', ['Describe the four strokes of a petrol engine', 'Explain the function of a clutch or coupling', 'Discuss energy efficiency and emissions']),
        ]),
      ]),
    ]
  }
  return [
    st('Design Project and Entrepreneurship', 'Designing, costing and presenting solutions.', [
      ss('Design and enterprise', [
        ls('The design process and project planning', 'Apply the design process to plan a practical project.', 'The design process moves from identifying a need through researching, designing, making and evaluating. Planning tasks and timelines helps complete projects on time.', ['Write a design brief and specification', 'Plan tasks, materials and a timeline', 'Evaluate your finished project against the specification']),
        ls('Entrepreneurship and costing a project', 'Cost a project and describe how to present and sell it.', 'Project costing estimates material, labour and overhead expenses. An entrepreneur identifies a need, produces a solution and markets it responsibly.', ['Prepare a simple cost sheet for a prototype', 'Suggest a selling price with a reasonable profit margin', 'Prepare a short presentation of your project']),
      ]),
    ]),
  ]
}

export function seniorStemBlueprints(g: 10 | 11 | 12): SubjectSpec[] {
  return [
    {
      key: 'english',
      name: 'English',
      description: 'Advanced communication, literary analysis and academic writing.',
      icon: 'BookOpen',
      accent: 'sky',
      strands: [
        st('Communication Skills', 'Speaking and listening with confidence.', [
          ss('Presentations and discussion', [
            ls('Public speaking and presentation skills', 'Plan and deliver a well-structured presentation.', 'A strong presentation has a clear structure, supporting visuals and confident delivery. Rehearsing helps control time and reduces nervousness.', ['Structure a talk with introduction, body and conclusion', 'Prepare simple visual aids', 'Speak with appropriate pace, tone and gestures']),
          ]),
        ]),
        st('Reading and Literary Appreciation', 'Critical reading of texts.', [
          ss('Literary analysis', [
            ls('Critical reading of fiction and non-fiction', 'Analyse texts for theme, purpose, audience and bias.', 'Critical readers question what they read and look for evidence. They identify the author\'s stance and how language influences the audience.', ['Identify theme and purpose in a text', 'Detect bias and loaded language', 'Support opinions with evidence from the text']),
            ls('Summary and note-making skills', 'Summarise texts concisely and make organised notes.', 'Summarising rewrites the main ideas in your own words without losing meaning. Good notes use headings, short phrases and diagrams.', ['Identify key ideas in a passage', 'Write a summary within a word limit', 'Organise notes with headings and bullet points']),
          ]),
        ]),
        st('Grammar and Style', 'Precise and effective language use.', [
          ss('Advanced grammar and style', [
            ls('Advanced grammar and style', 'Use a range of sentence structures and punctuation accurately.', 'Writers vary sentence length and structure for effect. Accurate punctuation makes meaning clear.', ['Use colons, semicolons and dashes correctly', 'Recognise common grammar errors and correct them', 'Revise a paragraph for clarity and concision']),
          ]),
        ]),
        st('Writing', 'Functional, argumentative and research writing.', [
          ss('Essay and research writing', [
            ls('Argumentative and functional writing', 'Write well-organised argumentative and functional pieces.', 'An argumentative essay states a position, gives evidence and addresses counterarguments. Functional writing includes letters, reports, speeches and articles.', ['Write a thesis statement', 'Develop paragraphs with evidence', 'Use formal register in functional writing']),
            ls('Introduction to research writing', 'Plan and write a short research report with citations.', 'Research writing presents a question, gathers credible information from sources and acknowledges them through citations.', ['Formulate a research question', 'Take notes from credible sources', 'Cite sources and list references']),
          ]),
        ]),
      ],
    },
    {
      key: 'kiswahili',
      name: 'Kiswahili / Kenya Sign Language',
      description: 'Uwasilishaji, fasihi, sarufi na uandishi wa kiwango cha juu.',
      icon: 'Languages',
      accent: 'orange',
      strands: [
        st('Kusikiliza na Kuzungumza', 'Uwasilishaji na mijadala.', [
          ss('Uwasilishaji', [
            ls('Uwasilishaji wa mdomo na hoja', 'Kufikia mwisho wa somo, mwanafunzi aweze kuwasilisha hoja kwa ufasaha.', 'Uwasilishaji mzuri hupangwa vizuri na hutolewa kwa sauti ya kuaminika. Mijadala hujenga uwezo wa kufikiri kwa kina.', ['Panga utangulizi, mwili na hitimisho la hoja', 'Tumia lugha ya kitaalamu na yenye heshima', 'Jibu maswali ya hadhira kwa usahihi']),
          ]),
        ]),
        st('Kusoma na Ufahamu', 'Ufahamu wa kina na fasihi.', [
          ss('Fasihi na ufahamu', [
            ls('Uchambuzi wa kifungu na ufahamu wa kina', 'Kufikia mwisho wa somo, mwanafunzi aweze kuchambua kifungu na kujibu maswali ya kina.', 'Ufahamu wa kina unahitaji kufuatilia hoja kuu, mitindo ya lugha na maana zilizojificha.', ['Tambua hoja kuu na hoja ndogo', 'Eleza mtindo wa lugha uliotumika', 'Jibu maswali ya ufahamu kwa ufasaha']),
            ls('Kuchambua kazi za fasihi', 'Kufikia mwisho wa somo, mwanafunzi aweze kuchambua wahusika, mada na maudhui katika kazi za fasihi.', 'Fasihi huhusisha riwaya, tamthilia na mashairi. Uchambuzi huzingatia wahusika, mandhari, mada na mtindo wa kazi.', ['Tambua wahusika na sifa zao', 'Eleza mada kuu ya kazi', 'Toa mifano kutoka kwenye kazi']),
          ]),
        ]),
        st('Sarufi na Uandika', 'Mtindo wa lugha na uandishi wa hoja.', [
          ss('Sarufi na uandishi', [
            ls('Sarufi na mtindo wa lugha', 'Kufikia mwisho wa somo, mwanafunzi aweze kutumia sarufi na mtindo mwafaka.', 'Mitindo ya lugha hubadilika kulingana na mazingira, kama lugha ya kitaalamu, ya kirafiki au ya fasihi.', ['Tumia lugha ya kitaalamu katika barua rasmi', 'Tumia nahau na misemo kwa usahihi', 'Sahihisha makosa ya sarufi katika sentensi']),
            ls('Insha ya hoja', 'Kufikia mwisho wa somo, mwanafunzi aweze kuandika insha ya hoja yenye hoja na mifano.', 'Insha ya hoja huanza na msimamo, kisha hutoa hoja na mifano, na kumalizia kwa hitimisho.', ['Andika msimamo wako wazi', 'Toa hoja tatu zenye mifano', 'Maliza kwa hitimisho linalounga mkono msimamo']),
          ]),
        ]),
      ],
    },
    {
      key: 'math',
      name: 'Mathematics',
      description: 'Advanced algebra, calculus, vectors, statistics and financial mathematics.',
      icon: 'Calculator',
      accent: 'forest',
      strands: mathStrands(g),
    },
    {
      key: 'physics',
      name: 'Physics',
      description: 'Mechanics, electricity, waves, modern physics and beyond.',
      icon: 'Atom',
      accent: 'sky',
      strands: physicsStrands(g),
    },
    {
      key: 'chemistry',
      name: 'Chemistry',
      description: 'Atomic structure, bonding, moles, organic chemistry and physical chemistry.',
      icon: 'FlaskConical',
      accent: 'teal',
      strands: chemistryStrands(g),
    },
    {
      key: 'biology',
      name: 'Biology',
      description: 'Cells, physiology, genetics, ecology and biotechnology.',
      icon: 'Dna',
      accent: 'forest',
      strands: biologyStrands(g),
    },
    {
      key: 'compsci',
      name: 'Computer Studies',
      description: 'Systems, algorithms, programming, databases, networks and emerging technologies.',
      icon: 'Laptop',
      accent: 'violet',
      strands: computerStrands(g),
    },
    {
      key: 'tech',
      name: 'Technical and Engineering Studies',
      description: 'Technical drawing, materials, structures, mechanisms and project design.',
      icon: 'Wrench',
      accent: 'amber',
      strands: techStrands(g),
    },
  ]
}
