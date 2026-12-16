@extends('layouts.app')

@section('title', __('Learn Forex and the Stock Market in Swahili').' | Makombe Platform')

@section('content')

<section class="hero-section">
    <div class="hero-grid" aria-hidden="true"></div>
    <div class="container hero-container">
        <div class="row align-items-center gy-5">
            <div class="col-lg-7">
                <span class="eyebrow hero-eyebrow">
                    <span class="eyebrow-dot"></span>
                    {{ __('FINANCIAL EDUCATION · FOREX · DSE') }}
                </span>

                <h1>
                    {{ __('Learn Forex + the Stock Market in Swahili.') }}
                    <span>{{ __('Build your financial future.') }}</span>
                </h1>

                <p class="hero-copy">
                    {{ __('Understand financial markets and investing, and build financial skills through our Forex and stock market lessons.') }}
                </p>

                <div class="hero-actions">
                    <a href="/register" class="btn btn-gold">
                        {{ __('Start for free') }}
                        <span aria-hidden="true">↗</span>
                    </a>
                    <a href="#courses" class="btn btn-outline-gold">
                        {{ __('Explore courses') }}
                    </a>
                </div>

                <div class="hero-trust">
                    <span class="trust-line"></span>
                    <span>{{ __('Education first. Risk management always.') }}</span>
                </div>

                <div class="hero-world-line">
                    <strong>{{ __('WHERE THE WORLD DOES MARKETS') }}</strong>
                    <span>{{ __('Join traders and investors building their financial future.') }}</span>
                </div>
            </div>

            <div class="col-lg-5">
                <div class="hero-market-panel">
                    <div class="hero-panel-top">
                        <div>
                            <span class="panel-kicker">{{ __('MARKET OVERVIEW') }}</span>
                            <h2>{{ __('Global and Tanzanian markets') }}</h2>
                        </div>
                        <span class="live-indicator">
                            <span></span>
                            {{ __('MARKET WATCH') }}
                        </span>
                    </div>

                    <div class="hero-chart" aria-label="{{ __('Illustrative market trend chart') }}">
                        <div class="chart-lines" aria-hidden="true">
                            <span></span><span></span><span></span><span></span>
                        </div>
                        <svg viewBox="0 0 480 185" role="img" aria-labelledby="hero-chart-title">
                            <title id="hero-chart-title">{{ __('Illustrative market chart, not current prices') }}</title>
                            <defs>
                                <linearGradient id="heroChartFill" x1="0" x2="0" y1="0" y2="1">
                                    <stop offset="0%" stop-color="#d4af37" stop-opacity=".28" />
                                    <stop offset="100%" stop-color="#d4af37" stop-opacity="0" />
                                </linearGradient>
                            </defs>
                            <path class="chart-area" d="M0 148 C28 142 30 112 57 124 S91 132 112 101 S150 111 171 87 S205 105 227 75 S257 93 281 61 S319 83 342 52 S376 68 395 35 S434 57 480 12 V185 H0 Z" />
                            <path class="chart-stroke" d="M0 148 C28 142 30 112 57 124 S91 132 112 101 S150 111 171 87 S205 105 227 75 S257 93 281 61 S319 83 342 52 S376 68 395 35 S434 57 480 12" />
                            <circle cx="480" cy="12" r="5" class="chart-point" />
                        </svg>
                        <div class="chart-caption">
                            <span>{{ __('Illustrative chart') }}</span>
                            <span>Forex <i></i> DSE</span>
                        </div>
                    </div>

                    <div class="hero-panel-bottom">
                        <div>
                            <span class="panel-kicker">{{ __('YOUR NEXT STEP') }}</span>
                            <strong>{{ __('Learn before you trade.') }}</strong>
                        </div>
                        <a href="#about-us" aria-label="{{ __('About Makombe Platform') }}">↗</a>
                    </div>
                </div>
            </div>
        </div>
    </div>
    <a class="scroll-cue" href="#live-prices" aria-label="{{ __('Go to market prices') }}">
        <span></span>
    </a>
</section>

<section class="ticker-section" id="live-prices">
    <div class="container">
        <div class="section-heading ticker-heading">
            <div>
                <span class="eyebrow">{{ __('MARKET WATCH') }}</span>
                        <h2>{{ __('LIVE MARKET PRICES') }}</h2>
            </div>
            <p>{{ __('Gold and EUR/USD via TradingView. DSE prices are shown only after they are entered from a verified source.') }}</p>
        </div>

        <div class="row g-3">
            <div class="col-md-6 col-xl-3">
                <article class="quote-card global-quote-card">
                    <div class="quote-heading">
                        <span class="quote-mark">AU</span>
                        <div>
                            <strong>Gold</strong>
                            <span>XAU/USD · {{ __('Spot gold') }}</span>
                        </div>
                    </div>
                    <div class="tradingview-widget-container quote-widget">
                        <div class="tradingview-widget-container__widget"></div>
                        <script
                            type="text/javascript"
                            src="https://s3.tradingview.com/external-embedding/embed-widget-ticker-tape.js"
                            async
                        >
                            {
                                "symbols": [{ "proName": "OANDA:XAUUSD", "title": "XAU/USD" }],
                                "showSymbolLogo": false,
                                "isTransparent": true,
                                "displayMode": "adaptive",
                                "colorTheme": "dark",
                                "locale": "en"
                            }
                        </script>
                    </div>
                    <dl class="quote-meta-list">
                        <div><dt>{{ __('Change') }}</dt><dd>{{ __('Shown by TradingView') }}</dd></div>
                        <div><dt>{{ __('Market status') }}</dt><dd>{{ __('TradingView feed') }}</dd></div>
                        <div><dt>{{ __('Updated at') }}</dt><dd>{{ __('Timestamp not provided by the widget') }}</dd></div>
                    </dl>
                </article>
            </div>

            <div class="col-md-6 col-xl-3">
                <article class="quote-card global-quote-card">
                    <div class="quote-heading">
                        <span class="quote-mark">FX</span>
                        <div>
                            <strong>EUR/USD</strong>
                            <span>EUR/USD · Forex</span>
                        </div>
                    </div>
                    <div class="tradingview-widget-container quote-widget">
                        <div class="tradingview-widget-container__widget"></div>
                        <script
                            type="text/javascript"
                            src="https://s3.tradingview.com/external-embedding/embed-widget-ticker-tape.js"
                            async
                        >
                            {
                                "symbols": [{ "proName": "FX:EURUSD", "title": "EUR/USD" }],
                                "showSymbolLogo": false,
                                "isTransparent": true,
                                "displayMode": "adaptive",
                                "colorTheme": "dark",
                                "locale": "en"
                            }
                        </script>
                    </div>
                    <dl class="quote-meta-list">
                        <div><dt>{{ __('Change') }}</dt><dd>{{ __('Shown by TradingView') }}</dd></div>
                        <div><dt>{{ __('Market status') }}</dt><dd>{{ __('TradingView feed') }}</dd></div>
                        <div><dt>{{ __('Updated at') }}</dt><dd>{{ __('Timestamp not provided by the widget') }}</dd></div>
                    </dl>
                </article>
            </div>

            @foreach (['CRDB' => 'CRDB Bank Shares', 'VODA' => 'Vodacom Tanzania Shares'] as $symbol => $instrument)
                @php($quote = $marketQuotes->get($symbol))
                <div class="col-md-6 col-xl-3">
                    <article class="quote-card local-quote-card">
                        <div class="quote-heading">
                            <span class="quote-mark">{{ $symbol === 'CRDB' ? 'CR' : 'VO' }}</span>
                            <div>
                                <strong>{{ $instrument }}</strong>
                                <span>{{ $symbol }} · DSE</span>
                            </div>
                        </div>
                        <div class="quote-current-price">
                            @if ($quote && $quote->current_price !== null)
                                <strong>{{ number_format((float) $quote->current_price, 2) }}</strong>
                                <span>{{ __('TZS per share') }}</span>
                            @else
                                <strong class="quote-unavailable">{{ __('Unavailable') }}</strong>
                                <span>{{ __('No verified price is available') }}</span>
                            @endif
                        </div>
                        <dl class="quote-meta-list">
                            <div>
                                <dt>{{ __('Change') }}</dt>
                                <dd>
                                    @if ($quote && $quote->price_change !== null)
                                        {{ $quote->price_change > 0 ? '+' : '' }}{{ number_format((float) $quote->price_change, 2) }}
                                        ({{ $quote->percent_change > 0 ? '+' : '' }}{{ number_format((float) $quote->percent_change, 2) }}%)
                                    @else
                                        —
                                    @endif
                                </dd>
                            </div>
                            <div>
                                <dt>{{ __('Market status') }}</dt>
                                <dd>{{ $quote ? $marketStatusLabels[$quote->market_status] : 'Haipatikani' }}</dd>
                            </div>
                            <div>
                                <dt>{{ __('Updated at') }}</dt>
                                <dd>{{ $quote && $quote->quoted_at ? $quote->quoted_at->timezone(config('app.timezone'))->format('d M Y, H:i T') : '—' }}</dd>
                            </div>
                        </dl>
                        @if ($quote && $quote->source_url)
                            <a class="quote-source" href="{{ $quote->source_url }}" target="_blank" rel="noopener noreferrer">
                                {{ __('Source:') }} {{ $quote->source_name }} <span aria-hidden="true">↗</span>
                            </a>
                        @else
                            <span class="quote-source">{{ __('Price source has not been added yet') }}</span>
                        @endif
                    </article>
                </div>
            @endforeach
        </div>

        <p class="market-note">
            {{ __('TradingView may show delayed data and this widget does not display the exact time for each quote. DSE prices appear only after an administrator verifies the source and quote time.') }}
        </p>
    </div>
</section>

<section class="about-section section-space" id="about-us">
    <div class="container">
        <div class="row align-items-center gy-5">
            <div class="col-lg-6">
                <span class="eyebrow">{{ __('ABOUT MAKOMBE PLATFORM') }}</span>
                <h2 class="section-title">{{ __('Better knowledge.') }}<br><span>{{ __('More informed decisions.') }}</span></h2>
                <p class="section-copy">
                    {{ __('Makombe Platform provides financial education to help people understand Forex, investing, and Tanzania’s capital markets. We explain market concepts through structured lessons, practical examples, and a focus on risk management.') }}
                </p>
                <a href="#courses" class="text-link">{{ __('Explore learning topics') }} <span aria-hidden="true">↗</span></a>
            </div>
            <div class="col-lg-6">
                <div class="about-visual">
                    <div class="about-orbit orbit-one"></div>
                    <div class="about-orbit orbit-two"></div>
                    <div class="about-center">
                        <span>MP</span>
                        <strong>MAKOMBE<br>PLATFORM</strong>
                    </div>
                    <div class="about-pill pill-top"><span>01</span> {{ __('Learn in structured steps') }}</div>
                    <div class="about-pill pill-right"><span>02</span> {{ __('Practice with purpose') }}</div>
                    <div class="about-pill pill-bottom"><span>03</span> {{ __('Prioritize risk management') }}</div>
                </div>
            </div>
        </div>
    </div>
</section>

<section class="why-section section-space" id="why-us">
    <div class="container" id="courses">
        <div class="section-heading">
            <div>
                <span class="eyebrow">{{ __('WHY LEARN WITH US') }}</span>
                <h2 class="section-title">{{ __('Why choose us?') }}</h2>
            </div>
            <p>{{ __('Build your understanding step by step with practical content about Tanzanian and global markets.') }}</p>
        </div>

        <div class="row g-4">
            <div class="col-lg-6">
                <article class="education-path forex-path">
                    <div class="education-path-heading">
                        <span class="path-icon" aria-hidden="true">FX</span>
                        <div>
                            <span class="course-meta">{{ __('GLOBAL MARKETS') }}</span>
                            <h3>{{ __('Forex education') }}</h3>
                            <p>{{ __('Understand how the foreign exchange market works.') }}</p>
                        </div>
                    </div>
                    <ul class="education-topics">
                        <li><span>01</span><div><strong>{{ __('Introduction to Forex') }}</strong><small>{{ __('Currency pairs, pips, and market sessions.') }}</small></div></li>
                        <li><span>02</span><div><strong>{{ __('Technical Analysis') }}</strong><small>{{ __('Charts, trends, and important price levels.') }}</small></div></li>
                        <li><span>03</span><div><strong>{{ __('Trading Strategies') }}</strong><small>{{ __('Learn to plan and evaluate trading strategies.') }}</small></div></li>
                        <li><span>04</span><div><strong>{{ __('Risk Management') }}</strong><small>{{ __('Understand risk, position sizing, and capital.') }}</small></div></li>
                        <li><span>05</span><div><strong>{{ __('Trading Psychology') }}</strong><small>{{ __('Discipline and planned decision-making.') }}</small></div></li>
                    </ul>
                    <a href="/register" class="course-link">{{ __('Start learning') }} <span aria-hidden="true">↗</span></a>
                </article>
            </div>

            <div class="col-lg-6">
                <article class="education-path stocks-path">
                    <div class="education-path-heading">
                        <span class="path-icon" aria-hidden="true">DSE</span>
                        <div>
                            <span class="course-meta">{{ __('STOCK INVESTING') }}</span>
                            <h3>{{ __('Stock market education') }}</h3>
                            <p>{{ __('Learn about stock investing and the Dar es Salaam Stock Exchange.') }}</p>
                        </div>
                    </div>
                    <ul class="education-topics">
                        <li><span>01</span><div><strong>{{ __('Introduction to the stock market') }}</strong><small>{{ __('Stocks, primary markets, and secondary markets.') }}</small></div></li>
                        <li><span>02</span><div><strong>{{ __('Dar es Salaam Stock Exchange') }}</strong><small>{{ __('How Tanzania’s stock market works.') }}</small></div></li>
                        <li><span>03</span><div><strong>{{ __('Stock investing education') }}</strong><small>{{ __('Share ownership and investing fundamentals.') }}</small></div></li>
                        <li><span>04</span><div><strong>{{ __('Fundamental Analysis') }}</strong><small>{{ __('Read company reports and financial indicators.') }}</small></div></li>
                        <li><span>05</span><div><strong>{{ __('Investment Strategies') }}</strong><small>{{ __('Build a plan around your goals and risk.') }}</small></div></li>
                    </ul>
                    <a href="/register" class="course-link">{{ __('Start learning') }} <span aria-hidden="true">↗</span></a>
                </article>
            </div>
        </div>
    </div>
</section>

<section class="books-section section-space" id="books">
    <div class="container">
        <div class="books-panel">
            <div>
                <span class="eyebrow">{{ __('BOOKS AND RESOURCES') }}</span>
                <h2 class="section-title">{{ __('Learn by') }} <span>{{ __('reading more.') }}</span></h2>
                <p class="section-copy">
                    {{ __('A list of reviewed books and learning resources will appear here after our team selects them. We will not list publications that have not yet been verified.') }}
                </p>
            </div>
            <span class="books-status"><span></span> {{ __('Resources are being prepared') }}</span>
        </div>
    </div>
</section>

<section class="books-section section-space" id="live-classes">
    <div class="container">
        <div class="books-panel">
            <div>
                <span class="eyebrow">{{ __('LIVE CLASSES') }}</span>
                <h2 class="section-title">{{ __('Learn together') }} <span>{{ __('with instructors.') }}</span></h2>
                <p class="section-copy">
                    {{ __('The live class schedule will be posted here once confirmed. Register to receive class updates.') }}
                </p>
            </div>
            <a href="{{ route('register') }}" class="btn btn-gold">
                {{ __('Register') }} <span aria-hidden="true">↗</span>
            </a>
        </div>
    </div>
</section>

<section class="trades-section section-space" id="winning-trades">
    <div class="container">
        <div class="section-heading">
            <div>
                <span class="eyebrow">{{ __('PAST RESULTS · ADMIN VERIFIED') }}</span>
                <h2 class="section-title">{{ __('WINNING TRADES') }}</h2>
            </div>
            <p>{{ __('Only genuine records uploaded and verified by an administrator are shown here.') }}</p>
        </div>

        @if ($tradeScreenshots->isNotEmpty())
            <div class="row g-4 trade-gallery">
                @foreach ($tradeScreenshots as $tradeScreenshot)
                    <div class="col-md-6 col-xl-3">
                        <article class="trade-card">
                            <button
                                class="trade-preview-trigger"
                                type="button"
                                data-trade-preview
                                data-preview-src="{{ asset('storage/'.$tradeScreenshot->image_path) }}"
                                data-preview-alt="{{ $tradeScreenshot->title }} — {{ $tradeScreenshot->instrument }}"
                                aria-label="{{ __('Enlarge image of') }} {{ $tradeScreenshot->instrument }}"
                            >
                                <img
                                    src="{{ asset('storage/'.$tradeScreenshot->image_path) }}"
                                    alt="{{ $tradeScreenshot->title }} — {{ $tradeScreenshot->instrument }}"
                                    loading="lazy"
                                >
                                <span class="trade-preview-label">{{ __('Click to view a larger image') }}</span>
                            </button>
                            <div class="trade-content">
                                <div class="trade-record-top">
                                    <span class="trade-instrument">{{ $tradeScreenshot->instrument }}</span>
                                    <time datetime="{{ $tradeScreenshot->trade_date->toDateString() }}">
                                        {{ $tradeScreenshot->trade_date->format('d M Y') }}
                                    </time>
                                </div>
                                <h3>{{ $tradeScreenshot->title }}</h3>
                                <p class="trade-result">{{ $tradeScreenshot->result_summary }}</p>
                                <p>{{ $tradeScreenshot->analysis }}</p>
                                <span class="verified-record"><span></span> {{ __('Verified') }}</span>
                            </div>
                        </article>
                    </div>
                @endforeach
            </div>
        @else
            <div class="empty-content-state">
                <span class="empty-state-icon" aria-hidden="true">↗</span>
                <h3>{{ __('There are no verified trades to display yet.') }}</h3>
                <p>{{ __('Images will appear after an administrator uploads and verifies genuine records.') }}</p>
            </div>
        @endif

        <p class="trade-disclaimer">
            {{ __('Past performance does not guarantee future results. Trading and investing involve the risk of losing capital.') }}
        </p>
    </div>
</section>

<section class="signal-section section-space" id="signals">
    <div class="container">
        <div class="signal-panel">
            <div class="signal-grid" aria-hidden="true"></div>
            <div class="signal-copy">
                <span class="eyebrow">{{ __('EDUCATIONAL SIGNALS') }}</span>
                <h2>{{ __('Learn the plan.') }}<br><span>{{ __('Understand the risk.') }}</span></h2>
                <p>
                    {{ __('Signals are published only after review by our team. There are currently no active signals.') }}
                </p>
                <a href="/register" class="btn btn-gold">{{ __('Get free updates') }} <span aria-hidden="true">↗</span></a>
            </div>
            <div class="signal-ticket">
                <div class="signal-ticket-top">
                    <span class="signal-live-dot"></span>
                    <span>{{ __('PUBLIC SIGNAL BOARD') }}</span>
                    <span class="signal-ticket-status">{{ __('NO ACTIVE SIGNALS') }}</span>
                </div>
                <div class="signal-ticket-body">
                    <span class="signal-ticket-icon" aria-hidden="true">⌁</span>
                    <strong>{{ __('Waiting for a reviewed setup') }}</strong>
                    <span>{{ __('Updates will be shared when available.') }}</span>
                </div>
                <div class="signal-ticket-footer">
                    <span>{{ __('LEARN THE PLAN') }}</span>
                    <span>{{ __('RESPECT THE RISK') }}</span>
                </div>
            </div>
        </div>
    </div>
</section>

<section class="testimonials-section section-space" id="testimonials">
    <div class="container">
        <div class="section-heading">
            <div>
                <span class="eyebrow">{{ __('OUR STUDENTS') }}</span>
                <h2 class="section-title">{{ __('Real feedback.') }}<br><span>{{ __('Shared with permission.') }}</span></h2>
            </div>
            <p>{{ __('Testimonials appear only after the student gives consent and an administrator verifies them.') }}</p>
        </div>

        @if ($testimonials->isNotEmpty())
            <div class="row g-4">
                @foreach ($testimonials as $testimonial)
                    <div class="col-md-6 col-xl-4">
                        <article class="testimonial-card">
                            <div class="testimonial-card-top">
                                @if ($testimonial->photo_path)
                                    <img
                                        class="testimonial-photo"
                                        src="{{ asset('storage/'.$testimonial->photo_path) }}"
                                        alt="{{ __('Photo of') }} {{ $testimonial->student_name }}"
                                        loading="lazy"
                                    >
                                @else
                                    <span class="testimonial-photo testimonial-initials" aria-hidden="true">
                                        {{ mb_strtoupper(mb_substr($testimonial->student_name, 0, 1)) }}
                                    </span>
                                @endif
                                <div>
                                    <h3>{{ $testimonial->student_name }}</h3>
                                    <span>{{ $testimonial->course_name }}</span>
                                </div>
                            </div>
                            @if ($testimonial->rating)
                                <div class="testimonial-rating" aria-label="{{ __('Rating') }} {{ $testimonial->rating }} {{ __('out of 5') }}">
                                    @for ($star = 1; $star <= 5; $star++)
                                        <span class="{{ $star <= $testimonial->rating ? 'is-filled' : '' }}" aria-hidden="true">★</span>
                                    @endfor
                                </div>
                            @endif
                            <blockquote>{{ $testimonial->feedback }}</blockquote>
                            <span class="verified-record"><span></span> {{ __('Verified testimonial') }}</span>
                        </article>
                    </div>
                @endforeach
            </div>
        @else
            <div class="empty-content-state">
                <span class="empty-state-icon" aria-hidden="true">“</span>
                <h3>{{ __('Student testimonials will appear here.') }}</h3>
                <p>{{ __('We publish genuine feedback only with the student’s permission.') }}</p>
            </div>
        @endif
    </div>
</section>

<section class="team-section section-space" id="team">
    <div class="container">
        <div class="team-panel">
            <div class="team-intro">
                <span class="eyebrow">{{ __('OUR TEAM') }}</span>
                <h2 class="section-title">{{ __('Better learning starts') }}<br><span>{{ __('with better guidance.') }}</span></h2>
                <p class="section-copy">
                    {{ __('Leader profiles and responsibilities will be added here after verification.') }}
                </p>
                <a href="#contact" class="text-link">{{ __('Contact us') }} <span aria-hidden="true">↗</span></a>
            </div>
            <div class="team-profile-placeholder">
                <div class="team-avatar" aria-hidden="true">
                    <span></span>
                    <span></span>
                    <span></span>
                </div>
                <span class="eyebrow">MAKOMBE PLATFORM</span>
                <h3>{{ __('The people behind our mission.') }}</h3>
                <p>{{ __('Leader names, qualifications, and photos will be added after approval and verification.') }}</p>
                <div class="team-profile-line"><span></span><span></span><span></span></div>
            </div>
        </div>
    </div>
</section>

<section class="cta-section" id="join">
    <div class="container">
        <div class="cta-panel">
            <div class="cta-glow" aria-hidden="true"></div>
            <span class="eyebrow">{{ __('YOUR NEXT STEP') }}</span>
            <h2>{{ __('Ready to learn about markets') }}<br><span>{{ __('with greater understanding?') }}</span></h2>
            <p>{{ __('Join Makombe Platform and start learning with a focus on risk.') }}</p>
            <a href="/register" class="btn btn-gold">{{ __('Register for free') }} <span aria-hidden="true">↗</span></a>
            <span class="cta-note">{{ __('Financial education only. No profits are guaranteed.') }}</span>
        </div>
    </div>
</section>

<dialog class="image-preview-dialog" id="tradeImagePreview" aria-labelledby="tradeImagePreviewTitle">
    <div class="image-preview-header">
        <h2 id="tradeImagePreviewTitle">{{ __('Trade image') }}</h2>
        <button type="button" class="preview-close" data-close-preview aria-label="{{ __('Close image') }}">&times;</button>
    </div>
    <img id="tradeImagePreviewImage" src="" alt="">
</dialog>

@pushOnce('scripts')
    <script>
        const tradePreviewDialog = document.getElementById('tradeImagePreview');
        const tradePreviewImage = document.getElementById('tradeImagePreviewImage');
        const tradePreviewTitle = document.getElementById('tradeImagePreviewTitle');

        document.addEventListener('click', (event) => {
            const previewButton = event.target.closest('[data-trade-preview]');

            if (previewButton) {
                tradePreviewImage.src = previewButton.dataset.previewSrc;
                tradePreviewImage.alt = previewButton.dataset.previewAlt;
                tradePreviewTitle.textContent = previewButton.dataset.previewAlt;
                tradePreviewDialog.showModal();
            }

            if (event.target.matches('[data-close-preview]')) {
                tradePreviewDialog.close();
            }

            if (event.target === tradePreviewDialog) {
                tradePreviewDialog.close();
            }
        });
    </script>
@endPushOnce

@endsection
