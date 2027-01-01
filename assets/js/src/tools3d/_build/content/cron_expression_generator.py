from content._art import tile, icon_svg, step_table


def panel(t):
    ex = [('Every 5 minutes', '*/5 * * * *'), ('Every day at 9:00', '0 9 * * *'), ('Weekdays at 18:30', '30 18 * * 1-5'), ('1st of the month', '0 0 1 * *'), ('Every Sunday', '0 10 * * 0'), ('Every hour', '@hourly')]
    btns = ''.join(f'<button type="button" class="t3-btn t3-btn--ghost" data-ex="{e}">{n}</button>' for n, e in ex)
    parts = [('Minute', '0–59'), ('Hour', '0–23'), ('Day', '1–31'), ('Month', '1–12'), ('Weekday', '0–6, Sun=0')]
    fields = ''.join(f'<label class="t3-cronpart"><span>{n}<small>{r}</small></span><input data-part class="t3-code" spellcheck="false" aria-label="{n}"></label>' for n, r in parts)
    return f'''
        <div class="t3-calc" data-cron>
          <label class="t3-field"><span class="t3-field__label">Cron expression <button type="button" class="t3-link" data-copy>Copy</button></span><span class="t3-field__box"><input id="cr-in" class="t3-code" value="30 18 * * 1-5" spellcheck="false" autocomplete="off" aria-describedby="cr-say"></span></label>
          <div class="t3-cronparts">{fields}</div>
          <p class="t3-err" data-err hidden></p>
          <div class="t3-answer"><p id="cr-say" data-say aria-live="polite"></p></div>
          <div class="t3-row"><span class="t3-hint" style="margin:0">Examples:</span>{btns}</div>
          <p class="t3-sub">Next runs (your time zone)</p>
          <ul class="t3-units t3-runs" data-next></ul>
        </div>'''


TOOL = {
    'slug': 'cron-expression-generator',
    'name': 'Cron Expression Generator',
    'title': 'Cron Expression Generator and Explainer: Plain English and Next Run Times',
    'desc': 'Build or paste a cron expression and read it in plain English, with the next run times in your time zone. Handles *, lists, ranges, steps, month and day names, and @daily-style shortcuts.',
    'eyebrow': 'Developer · Scheduling · No sign-up',
    'h1': ('CRON', 'SCHEDULE'),
    'lead': 'Type a cron expression, or fill the five boxes, and see what it means and when it will run next. The 3D clock and calendar jump to the next run.',
    'badges': ['Plain English', 'Next 6 runs', 'Steps and ranges'],
    'hero_icon': '<span class="t3-conv"><b>* * *</b></span>',
    'glow': 'rgba(77, 107, 255, .28)',
    'stage_label': 'A 3D clock and flip calendar showing the next time the schedule will run.',
    'icon': icon_svg('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2"/><path d="M5 3 2 6M22 6l-3-3"/>'),
    'card': 'Read cron expressions in plain English and see the next run times.',
    'tag': 'Developer',
    'category': 'DeveloperApplication',
    'panel': panel,
    'steps': [
        ('<div class="m-text"><span>30 18 * * 1-5</span></div>', 'Type a cron expression or pick an example.'),
        ('<div class="m-text"><span>At 18:30, on Monday…Friday</span></div>', 'Read what it means in plain English.'),
        (step_table([('Next', 'Mon 18:30'), ('Then', 'Tue 18:30')]), 'Check the next run times in your time zone.'),
    ],
    'uses': [
        ('“When will this backup job actually run?”', tile('0 2 * * *', '02:00 daily', '#2f5bff'), 'Server jobs', 'Paste the line from crontab to see it in plain English and the next dates.'),
        ('“Send the report every weekday evening.”', tile('30 18 * * 1-5', 'weekdays', '#17c3a2'), 'Scheduled reports', 'Fill Hour 18, Minute 30 and Weekday 1-5, then copy the expression.'),
        ('“Run every 15 minutes.”', tile('*/15', 'every 15 min', '#ffb01f', '#1a1c24'), 'Polling and syncing', 'A step like */15 in the minute field means 0, 15, 30 and 45.'),
    ],
    'table': {
        'title': 'Cron fields and symbols',
        'cols': ['Symbol', 'Meaning', 'Example'],
        'rows': [
            ('*', 'Every value', '* in hour = every hour'),
            (',', 'A list', '1,15 = on the 1st and 15th'),
            ('-', 'A range', '1-5 = Monday to Friday'),
            ('/', 'A step', '*/10 = every 10'),
            ('JAN–DEC, SUN–SAT', 'Names instead of numbers', 'MON-FRI'),
            ('@daily, @hourly…', 'Shortcuts', '@weekly = 0 0 * * 0'),
        ],
        'note': 'Order: minute, hour, day of month, month, day of week. If both day fields are set, cron runs when either matches.',
    },
    'example': {
        'title': 'Reading 0 9 1 * *',
        'paras': [
            'Minute 0, hour 9, day 1, every month, any weekday.',
            'So it runs at 09:00 on the first day of every month. Change the day to 1,15 to run on the 1st and the 15th.',
        ],
        'math': '<p><span>0 9</span><b>09:00</b></p><p><span>1 * *</span><b>day 1, every month</b></p>',
    },
    'mistakes': [
        ('Forgetting the server’s time zone', 'Cron uses the server clock. The next runs here are in your time zone; check what the server uses.'),
        ('Setting both day fields', '0 0 13 * 5 runs on the 13th AND on every Friday, not only Friday the 13th.'),
        ('Minute * by mistake', '* 9 * * * runs every minute from 09:00 to 09:59, not once at 9.'),
    ],
    'faq': [
        ('What is a cron expression?', 'Five fields (minute, hour, day of month, month, day of week) that tell a scheduler when to run a job.'),
        ('How do I run a job every 5 minutes?', '*/5 * * * *'),
        ('How do I run on weekdays only?', 'Put 1-5 in the day-of-week field, like 0 9 * * 1-5.'),
        ('Does it support seconds?', 'No. Standard cron has five fields; some systems like Quartz add seconds.'),
        ('What time zone are the next runs in?', 'Your browser’s time zone.'),
        ('Does it work offline?', 'Yes, once the page has loaded.'),
    ],
    'related': ['unix-timestamp-converter', 'time-zone-converter', 'regex-tester', 'json-formatter'],
}
