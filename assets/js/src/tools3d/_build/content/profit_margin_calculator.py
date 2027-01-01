from content._art import tile, icon_svg, step_table, step_text


def panel(t):
    def f(k, label, v, unit='cur'):
        suf = '<b data-cur-sym>৳</b>' if unit == 'cur' else f'<b>{unit}</b>' if unit else ''
        return f'<label class="t3-opt">{label}<span class="t3-suffix"><input class="t3-input" data-k="{k}" inputmode="decimal" value="{v}">{suf}</span></label>'
    fees = ''.join(f'<button type="button" data-fee="{v}">{n}</button>' for n, v in [('Shopify Payments 2.9% + 0.30', '2.9,0.30'), ('PayPal 3.49% + 0.49', '3.49,0.49'), ('bKash merchant 1.5%', '1.5,0'), ('SSLCommerz 2.5%', '2.5,0'), ('Cash on delivery 1%', '1,0')])
    return f'''
        <div class="t3-calc" data-profit>
          <div class="t3-row" style="margin-top:0"><label class="t3-select">Currency <select data-cur><option value="৳" selected>৳ BDT</option><option value="$">$ USD</option><option value="£">£ GBP</option><option value="€">€ EUR</option><option value="₹">₹ INR</option><option value="AED ">AED</option></select></label></div>
          <div class="t3-opts">
            {f('price', 'Selling price', '1850')}{f('cost', 'Product cost', '720')}{f('ship', 'Shipping you pay', '120')}{f('other', 'Packaging and other', '40')}
            {f('pct', 'Payment fee', '2.5', '%')}{f('fixed', 'Fixed fee per order', '0')}{f('app', 'Apps and platform', '0', '%')}{f('ads', 'Ad cost per order', '250')}
          </div>
          <div class="t3-chips t3-chips--auto" style="margin-top:10px">{fees}</div>
          <div class="t3-stats t3-stats--4">
            <div class="t3-stat"><b data-r="profit">—</b><span>Profit per order</span></div>
            <div class="t3-stat"><b data-r="margin">—</b><span>Margin</span></div>
            <div class="t3-stat"><b data-r="markup">—</b><span>Markup</span></div>
            <div class="t3-stat"><b data-r="month">—</b><span>Profit a month</span></div>
          </div>
          <p class="t3-sub">Where each order’s money goes</p>
          <div class="t3-split" data-split></div>
          <ul class="t3-kv t3-kv--2" data-breakdown></ul>
          <p class="t3-verdict" data-msg aria-live="polite"></p>
          <div class="t3-two" style="margin-top:12px">{f('units', 'Orders a month', '300', '')}{f('target', 'Target margin', '25', '%')}</div>
        </div>'''


TOOL = {
    'slug': 'profit-margin-calculator',
    'name': 'Profit Margin Calculator',
    'title': 'Shopify Profit Margin Calculator | Profit per Order & Break-even ROAS',
    'desc': 'Work out profit per order, margin and markup for a Shopify or online store product after product cost, shipping, payment fees, apps and ads. See break-even ROAS, the most you can spend on ads and the price for your target margin. Taka, dollars and more.',
    'eyebrow': 'E-commerce · Pricing · No sign-up',
    'h1': ('PROFIT', 'MARGIN'),
    'lead': 'Type your price and costs and see what each order really leaves you. The 3D gauge swings to your margin, red below 10%, green from 20%, and the bar shows where every taka goes.',
    'badges': ['Break-even ROAS', 'bKash, Shopify fees', 'Taka or dollars'],
    'hero_icon': '<span class="t3-conv"><b>৳</b><i>→</i><b class="is-on">%</b></span>',
    'glow': 'rgba(61, 220, 151, .24)',
    'stage_label': 'A dashboard gauge showing your profit margin, with red, amber and green zones and the profit per order on its readout.',
    'icon': icon_svg('<path d="M3 17l6-6 4 4 8-8"/><path d="M14 7h7v7"/>'),
    'card': 'Work out profit per order, margin and break-even ROAS for a product.',
    'tag': 'E-commerce',
    'category': 'BusinessApplication',
    'panel': panel,
    'steps': [
        (step_table([('Price', '৳1,850'), ('Cost', '৳720')]), 'Type the price and costs.'),
        (step_table([('Profit', '৳674'), ('Margin', '36.4%')]), 'See profit, margin and markup.'),
        (step_table([('Break-even ROAS', '2.00×')]), 'Set ad budgets with break-even ROAS.'),
    ],
    'uses': [
        ('“Can I afford Facebook ads for this product?”', tile('2.0×', 'ROAS', '#2f5bff'), 'Ad budgets', 'Break-even ROAS is the lowest return your ads can have without losing money. Below it, every sale costs you.'),
        ('“What should I charge?”', tile('25%', 'target', '#3ddc97', '#1a1c24'), 'Pricing', 'Set a target margin and the tool gives the price that reaches it after all fees and costs.'),
        ('“Free delivery: can we do it?”', tile('৳120', 'shipping', '#ffb01f', '#1a1c24'), 'Offers', 'Put the delivery charge into Shipping you pay and watch the margin; raise the price or set a minimum order if it turns amber.'),
    ],
    'table': {
        'title': 'Margin or markup?',
        'cols': ['', 'Formula', 'Example (cost ৳720, price ৳1,850)'],
        'rows': [
            ('Gross margin', '(price − cost) ÷ price', '61.1%'),
            ('Markup', '(price − cost) ÷ cost', '156.9%'),
            ('Net margin (this tool)', 'profit after all costs ÷ price', '36.4% with the sample costs'),
            ('Break-even ROAS', 'price ÷ money left before ads', '2.00×'),
        ],
        'note': 'Healthy net margins for online stores are often 10–30%; below 10% leaves little room for returns and discounts.',
    },
    'example': {
        'title': 'One order, step by step',
        'paras': [
            'Price ৳1,850. Costs: product ৳720, shipping ৳120, packaging ৳40, 2.5% payment fee (৳46.25), ads ৳250.',
            'Before ads the order leaves ৳923.75; after ads, ৳673.75 profit, a 36.4% margin. Break-even ROAS is 1,850 ÷ 923.75 = 2.00×.',
        ],
        'math': '<p><span>1,850 − 720 − 120 − 40 − 46.25</span><b>৳923.75</b></p><p><span>− ৳250 ads</span><b>৳673.75 (36.4%)</b></p>',
    },
    'mistakes': [
        ('Confusing margin and markup', 'A 50% markup is only a 33% margin. Price from margin, not markup.'),
        ('Forgetting returns and failed deliveries', 'Cash-on-delivery refusals cost shipping both ways. Add the average cost to Packaging and other.'),
        ('Judging ads by ROAS alone', 'A 3× ROAS can still lose money if your break-even ROAS is 3.5×. Compare the two.'),
    ],
    'faq': [
        ('How do I calculate profit margin?', 'Take the profit after all costs, divide by the selling price and multiply by 100.'),
        ('What is break-even ROAS?', 'The revenue your ads must bring for each taka or dollar spent so the order neither makes nor loses money.'),
        ('What is a good profit margin for an online store?', 'Many stores aim for 20% or more after ads; under 10% is risky.'),
        ('Does it include Shopify fees?', 'Pick a fee preset or type your own percentage and fixed fee, and add your plan and apps as a percentage.'),
        ('Can I share my numbers?', 'Yes. The page address keeps your numbers; copy it from the address bar.'),
        ('Is anything saved?', 'No. It is all worked out in your browser.'),
    ],
    'related': ['website-cost-calculator', 'shopify-speed-checker', 'shopify-csv-checker', 'utm-link-builder'],
}
