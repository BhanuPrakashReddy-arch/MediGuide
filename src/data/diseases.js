import { medicines } from './medicines.js'

const byName = (name) => medicines.find((medicine) => medicine.name === name)

export const diseases = [
  {
    slug: 'fever',
    name: 'Fever',
    description: 'A raised body temperature is commonly a response to infection or inflammation. The cause depends on the person and other symptoms.',
    symptoms: ['Raised temperature', 'Chills', 'Body aches', 'Tiredness'],
    recommendedMedicines: [byName('Paracetamol (acetaminophen)'), byName('Oral rehydration salts')].filter(Boolean),
    precautions: ['Seek prompt care for difficulty breathing, confusion, dehydration, or worsening symptoms.', 'Get advice before using medicines for infants, during pregnancy, or with long-term conditions.'],
    generalCareInformation: 'Rest and drink fluids as appropriate. For medicine use, follow the product label or ask a pharmacist or clinician; no individual dose is provided.',
  },
  {
    slug: 'common-cold',
    name: 'Common cold',
    description: 'A common cold is usually a mild viral infection affecting the nose and throat. Similar symptoms can have other causes.',
    symptoms: ['Runny or blocked nose', 'Sneezing', 'Sore throat', 'Cough'],
    recommendedMedicines: [byName('Paracetamol (acetaminophen)'), byName('Cetirizine')].filter(Boolean),
    precautions: ['Get medical advice for breathing difficulty, persistent fever, or symptoms that worsen.', 'Check combination cold products for duplicate ingredients.'],
    generalCareInformation: 'Rest and maintain fluids as comfortable. Ask a pharmacist whether an over-the-counter product is suitable for you.',
  },
  {
    slug: 'cough',
    name: 'Cough',
    description: 'Cough is a symptom with many possible causes, including infections, allergies, and airway irritation.',
    symptoms: ['Repeated coughing', 'Throat irritation', 'Mucus may be present', 'Sleep disruption'],
    recommendedMedicines: [],
    precautions: ['Seek urgent care for breathing difficulty, blue lips, severe chest pain, or blood when coughing.', 'A persistent or worsening cough should be assessed by a clinician.'],
    generalCareInformation: 'The suitable approach depends on the cause and age. Ask a pharmacist or clinician before using cough products, especially for children.',
  },
  {
    slug: 'headache',
    name: 'Headache',
    description: 'Headache can be related to tension, migraine, dehydration, illness, or other causes. This information cannot identify the cause.',
    symptoms: ['Pain or pressure in the head', 'Sensitivity to light or sound may occur', 'Nausea may occur'],
    recommendedMedicines: [byName('Paracetamol (acetaminophen)'), byName('Ibuprofen')].filter(Boolean),
    precautions: ['Seek urgent help for a sudden severe headache, new weakness, confusion, vision loss, or head injury.', 'Some pain relievers are not suitable for everyone, including during pregnancy or with certain conditions.'],
    generalCareInformation: 'Rest and fluids may help some mild headaches. Ask a pharmacist or clinician about product suitability and always follow the label.',
  },
  {
    slug: 'type-2-diabetes',
    name: 'Type 2 diabetes',
    description: 'Type 2 diabetes is a long-term condition affecting how the body regulates blood glucose. Diagnosis and treatment require a healthcare professional.',
    symptoms: ['Increased thirst', 'Frequent urination', 'Tiredness', 'Some people have no noticeable symptoms'],
    recommendedMedicines: [],
    precautions: ['Do not start, stop, or change diabetes medicine using this guide.', 'Seek urgent care for confusion, fainting, or severe illness.'],
    generalCareInformation: 'A clinician can discuss testing, ongoing care, and treatment options tailored to the individual.',
  },
  {
    slug: 'seasonal-allergies',
    name: 'Seasonal allergies',
    description: 'Seasonal allergies are immune reactions to environmental triggers such as pollen. Similar symptoms may have other causes.',
    symptoms: ['Sneezing', 'Itchy or watery eyes', 'Runny nose', 'Nasal congestion'],
    recommendedMedicines: [byName('Cetirizine')].filter(Boolean),
    precautions: ['Call emergency services for throat swelling, difficulty breathing, or fainting.', 'Some allergy medicines can cause drowsiness and may not suit everyone.'],
    generalCareInformation: 'A pharmacist can explain general allergy-product information and precautions for your circumstances.',
  },
]