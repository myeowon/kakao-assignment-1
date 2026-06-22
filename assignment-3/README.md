# My Todo — Next.js + FastAPI

## 실행 방법


### 백엔드 (FastAPI)

```bash
cd assignment-3/backend

python -m venv .venv
source .venv/bin/activate   # Mac/Linux
# .venv\Scripts\activate    # Windows

pip install -r requirements.txt
uvicorn main:app --reload
```

`http://localhost:8000/docs` 에서 API 문서를 확인할 수 있습니다.

---

### 프론트엔드 (Next.js)

```bash
cd assignment-3/frontend
npm install
npm run dev
```

`http://localhost:3000` 접속

> 백엔드 서버가 먼저 실행되어 있어야 합니다.

---

## 환경변수

`.env.local` 파일은 이미 생성되어 있으므로 별도 설정이 필요 없습니다.

| 파일 | 변수 | 값 |
|------|------|----|
| `frontend/.env.local` | `NEXT_PUBLIC_API_URL` | `http://localhost:3000/api` |
| `frontend/.env.local` | `BACKEND_URL` | `http://localhost:8000` |
| `backend/.env.local` | `DATABASE_URL` | `sqlite:///./todos.db` |
