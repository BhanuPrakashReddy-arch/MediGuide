# MediGuide API

Educational symptom guidance only. The API does not diagnose, prescribe, or replace a licensed healthcare professional. Clear emergency indicators bypass the question flow so a check-in does not delay urgent care.

## Run

1. Copy `.env.example` to `.env`. Set `MONGODB_URI` if you want MongoDB-backed directories; otherwise, read APIs use the included sample JSON.
2. Install dependencies with `npm install` from this folder.
3. Start the development server with `npm run dev`. The default URL is `http://localhost:5000`.
4. Configure a long, unique `ADMIN_API_KEY` before using admin endpoints.
5. Run `npm run migrate` to add new hospital fields and indexes without deleting records. Then run `npm run seed` to upsert bundled examples and medicine-disease links.

## Routes

- `GET /api/health`
- `POST /api/analyze`
- `GET /api/hospitals?city=Central%20District&department=Cardiology&specialization=Cardiology&emergency=true`
- `GET /api/hospitals/nearby?latitude=40.7412&longitude=-73.9896&radius=5000`
- `GET /api/nearby-care?latitude=13.6288&longitude=79.4192&radius=10000` (clinics, hospitals, and pharmacies from OpenStreetMap)
- `GET /api/doctors?hospital=Northstar&specialization=Cardiologist&rating=4.5`
- `GET /api/doctor` is an alias for the doctors route.
- `GET /api/medicines?search=fever&category=Pain`
- `GET /api/diseases?search=fever` (includes linked educational medicine information)
- `GET /api/admin/{diseases|medicines|hospitals}` (requires `X-Admin-Key`)
- `POST /api/admin/{diseases|medicines|hospitals}` (requires `X-Admin-Key`)
- `PATCH /api/admin/{diseases|medicines|hospitals}/:id` (requires `X-Admin-Key`)
- `DELETE /api/admin/{diseases|medicines|hospitals}/:id` (requires `X-Admin-Key`)

### Symptom check-in

Send the initial details. The API returns one question and no assessment result until required answers are complete.

```json
{
  "name": "Rahul",
  "age": 22,
  "gender": "Male",
  "symptom": "Left chest pain"
}
```

For each turn, send the original profile, all previous answers keyed by question ID, and the latest answer:

```json
{
  "age": 22,
  "gender": "Male",
  "symptom": "Left chest pain",
  "answers": { "pain_severity": 4 },
  "answer": { "questionId": "pain_quality", "value": "Dull" }
}
```

Responses use `stage: "questions"` with `nextQuestion` or `stage: "complete"` with an educational result. The question catalog is data-driven and unknown symptoms receive a general question path.

Google Places search is enabled for `/api/hospitals/nearby` when `GOOGLE_MAPS_API_KEY` is configured. The OpenAI provider is an optional adapter in `services/openAiProvider.js`; it is not called by symptom triage, which remains deterministic and rule-based.

The nearby-care directory uses the public OpenStreetMap Overpass API and includes OpenStreetMap attribution. User coordinates are used for that lookup and are not persisted by this API. Listings and opening hours may be incomplete; users should call a facility to confirm.