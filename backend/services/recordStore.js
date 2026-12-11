import doctorData from '../data/doctors.json' with { type: 'json' }
import diseaseData from '../data/diseases.json' with { type: 'json' }
import hospitalData from '../data/hospitals.json' with { type: 'json' }
import medicineData from '../data/medicines.json' with { type: 'json' }

export const sampleRecords = {
  doctors: structuredClone(doctorData),
  diseases: structuredClone(diseaseData),
  hospitals: structuredClone(hospitalData),
  medicines: structuredClone(medicineData),
  diseaseMedicines: [],
}