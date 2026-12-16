<?php

use App\Http\Controllers\Admin\AdminDashboardController;
use App\Http\Controllers\Admin\AdminLoginController;
use App\Http\Controllers\Admin\AdminModuleController;
use App\Http\Controllers\Admin\CeoUserController;
use App\Http\Controllers\Admin\CourseManagementController;
use App\Http\Controllers\Admin\MarketQuoteController;
use App\Http\Controllers\Admin\StudentTestimonialController;
use App\Http\Controllers\Admin\TradeScreenshotController;
use App\Http\Controllers\Admin\UserManagementController;
use App\Http\Controllers\Auth\StudentAuthController;
use App\Http\Controllers\Frontend\HomeController;
use App\Http\Controllers\LanguageController;
use App\Http\Controllers\Student\DashboardController;
use App\Http\Controllers\Student\StudentPageController;
use App\Http\Middleware\EnsureAdmin;
use App\Http\Middleware\EnsureCEO;
use Illuminate\Support\Facades\Route;

Route::get('/', HomeController::class)->name('home');
Route::post('/language', [LanguageController::class, 'update'])->name('language.update');

Route::middleware('guest')->group(function () {
    Route::get('/register', [StudentAuthController::class, 'createRegister'])->name('register');
    Route::post('/register', [StudentAuthController::class, 'register'])->name('register.store');
    Route::get('/login', [StudentAuthController::class, 'createLogin'])->name('login');
    Route::post('/login', [StudentAuthController::class, 'login'])
        ->middleware('throttle:5,1')
        ->name('login.store');
    Route::get('/forgot-password', [StudentAuthController::class, 'createForgotPassword'])->name('password.request');
    Route::post('/forgot-password', [StudentAuthController::class, 'sendResetLink'])
        ->middleware('throttle:3,1')
        ->name('password.email');
    Route::get('/reset-password/{token}', [StudentAuthController::class, 'createResetPassword'])->name('password.reset');
    Route::post('/reset-password', [StudentAuthController::class, 'resetPassword'])->name('password.update');
});

Route::middleware('auth')->prefix('dashboard')->name('student.')->group(function () {
    Route::get('/', DashboardController::class)->name('dashboard');
    Route::get('/my-courses', [StudentPageController::class, 'myCourses'])->name('my-courses');
    Route::get('/free-courses', [StudentPageController::class, 'freeCourses'])->name('free-courses');
    Route::get('/premium-courses', [StudentPageController::class, 'premiumCourses'])->name('premium-courses');
    Route::get('/my-progress', [StudentPageController::class, 'myProgress'])->name('progress');
    Route::get('/forex-signals', [StudentPageController::class, 'forexSignals'])->name('forex-signals');
    Route::get('/stock-signals', [StudentPageController::class, 'stockSignals'])->name('stock-signals');
    Route::get('/books-library', [StudentPageController::class, 'booksLibrary'])->name('books-library');
    Route::get('/live-classes', [StudentPageController::class, 'liveClasses'])->name('live-classes');
    Route::get('/payments', [StudentPageController::class, 'payments'])->name('payments');
    Route::get('/membership', [StudentPageController::class, 'membership'])->name('membership');
    Route::put('/profile', [DashboardController::class, 'updateProfile'])->name('profile.update');
    Route::put('/password', [DashboardController::class, 'updatePassword'])->name('password.update');
    Route::post('/logout', [StudentAuthController::class, 'logout'])->name('logout');
});

Route::prefix('admin')->name('admin.')->group(function () {
    Route::get('/login', [AdminLoginController::class, 'create'])->name('login');
    Route::post('/login', [AdminLoginController::class, 'store'])
        ->middleware('throttle:5,1')
        ->name('login.store');

    Route::middleware(EnsureAdmin::class)->group(function () {
        Route::post('/logout', [AdminLoginController::class, 'destroy'])->name('logout');
        Route::get('/', AdminDashboardController::class)->name('dashboard');
        Route::get('/users', [UserManagementController::class, 'index'])->name('users');
        Route::get('/users/create', [UserManagementController::class, 'create'])->name('users.create');
        Route::post('/users', [UserManagementController::class, 'store'])->name('users.store');
        Route::get('/users/export', [UserManagementController::class, 'export'])->name('users.export');
        Route::get('/users/{user}', [UserManagementController::class, 'show'])->name('users.show');
        Route::get('/users/{user}/edit', [UserManagementController::class, 'edit'])->name('users.edit');
        Route::put('/users/{user}', [UserManagementController::class, 'update'])->name('users.update');
        Route::delete('/users/{user}', [UserManagementController::class, 'destroy'])->name('users.destroy');
        Route::patch('/users/{user}/suspend', [UserManagementController::class, 'suspend'])->name('users.suspend');
        Route::patch('/users/{user}/activate', [UserManagementController::class, 'activate'])->name('users.activate');
        Route::post('/users/{user}/password-reset', [UserManagementController::class, 'sendPasswordResetLink'])->name('users.password-reset');
        Route::get('/courses', [CourseManagementController::class, 'index'])->name('courses');
        Route::get('/courses/create', [CourseManagementController::class, 'create'])->name('courses.create');
        Route::post('/courses', [CourseManagementController::class, 'store'])->name('courses.store');
        Route::get('/courses/{course}/edit', [CourseManagementController::class, 'edit'])->name('courses.edit');
        Route::put('/courses/{course}', [CourseManagementController::class, 'update'])->name('courses.update');
        Route::delete('/courses/{course}', [CourseManagementController::class, 'destroy'])->name('courses.destroy');
        Route::get('/free-courses', [CourseManagementController::class, 'freeCourses'])->name('free-courses');
        Route::get('/premium-courses', [CourseManagementController::class, 'premiumCourses'])->name('premium-courses');
        Route::get('/forex-signals', [AdminModuleController::class, 'forexSignals'])->name('forex-signals');
        Route::get('/stock-signals', [AdminModuleController::class, 'stockSignals'])->name('stock-signals');
        Route::get('/books', [AdminModuleController::class, 'books'])->name('books');
        Route::get('/live-classes', [AdminModuleController::class, 'liveClasses'])->name('live-classes');
        Route::get('/payments', [AdminModuleController::class, 'payments'])->name('payments');
        Route::get('/membership', [AdminModuleController::class, 'membership'])->name('membership');
        Route::get('/notifications', [AdminModuleController::class, 'notifications'])->name('notifications');
        Route::get('/market-quotes', [MarketQuoteController::class, 'edit'])->name('market-quotes.edit');
        Route::put('/market-quotes', [MarketQuoteController::class, 'update'])->name('market-quotes.update');

        Route::resource('trade-screenshots', TradeScreenshotController::class)->except(['show']);
        Route::resource('testimonials', StudentTestimonialController::class)->except(['show']);

        Route::middleware(EnsureCEO::class)->prefix('ceo')->name('ceo-users.')->group(function () {
            Route::get('/users', [CeoUserController::class, 'index'])->name('index');
            Route::get('/users/create', [CeoUserController::class, 'create'])->name('create');
            Route::post('/users', [CeoUserController::class, 'store'])->name('store');
        });
    });
});
