@echo off
echo Setting up InterviBot Backend Database...
echo.

cd backend

echo Copying environment template...
if not exist .env (
    copy .env.example .env
    echo .env file created. Please edit it with your database credentials.
    echo.
)

echo Installing dependencies...
call npm install

echo.
echo Generating Prisma client...
call npx prisma generate

echo.
echo Running database migrations...
call npx prisma migrate dev --name init

echo.
echo ======================================
echo Backend setup complete! ✅
echo ======================================
echo.
echo Next steps:
echo 1. Make sure PostgreSQL is running
echo 2. Edit backend/.env with your database credentials
echo 3. Run: npm run dev
echo.
pause
