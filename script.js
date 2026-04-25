document.addEventListener('DOMContentLoaded', () => {
    // Inputs
    const inputs = {
        materialCost: document.getElementById('materialCost'),
        partWeight: document.getElementById('partWeight'),
        printHours: document.getElementById('printHours'),
        printMinutes: document.getElementById('printMinutes'),
        machineHourlyRate: document.getElementById('machineHourlyRate'),
        laborTime: document.getElementById('laborTime'),
        laborHourlyRate: document.getElementById('laborHourlyRate'),
        hardwareCost: document.getElementById('hardwareCost'),
        packagingCost: document.getElementById('packagingCost'),
        vatRate: document.getElementById('vatRate'),
        vatRate: document.getElementById('vatRate'),
        materialType: document.getElementById('materialType'),
        printerProfile: document.getElementById('printerProfile'),
        // Advanced Machine Inputs
        printerCost: document.getElementById('printerCost'),
        lifeYears: document.getElementById('lifeYears'),
        maintenanceCost: document.getElementById('maintenanceCost'),
        uptime: document.getElementById('uptime'),
        powerConsumption: document.getElementById('powerConsumption'),
        electricityCost: document.getElementById('electricityCost'),
        bufferFactor: document.getElementById('bufferFactor'),
        materialEfficiency: document.getElementById('materialEfficiency'),
        // Toggles
        toggleAdvancedSettings: document.getElementById('toggleAdvancedSettings'),
        advancedSettings: document.getElementById('advancedSettings'),
        toggleIbanSettings: document.getElementById('toggleIbanSettings'),
        ibanSettings: document.getElementById('ibanSettings'),
        // IBAN Inputs
        bankName: document.getElementById('bankName'),
        ibanNumber: document.getElementById('ibanNumber'),
        recipientName: document.getElementById('recipientName'),
        paymentAmount: document.getElementById('paymentAmount'),
        // Slider
        marginSlider: document.getElementById('marginSlider'),
        marginDisplay: document.getElementById('marginDisplay')
    };

    // Printer Defaults (TL/hr)
    const PRINTER_RATES = {
        'custom': null,
        'ender3s1pro': 30,
        'bambulabp2s': 70
    };

    // Material Defaults (TL/kg)
    const MATERIAL_PRICES = {
        'PLA': 705,
        'PLA-Rainbow': 745,
        'PETG': 775,
    };

    // Outputs
    const outputs = {
        resMaterialCost: document.getElementById('resMaterialCost'),
        resMachineCost: document.getElementById('resMachineCost'),
        resLaborCost: document.getElementById('resLaborCost'),
        resExtraCost: document.getElementById('resExtraCost'),
        resHardwareCost: document.getElementById('resHardwareCost'),
        resPackagingCost: document.getElementById('resPackagingCost'),
        resTotalCost: document.getElementById('resTotalCost'),

        priceCompetitive: document.getElementById('priceCompetitive'),
        priceStandard: document.getElementById('priceStandard'),
        pricePremium: document.getElementById('pricePremium'),
        priceLuxury: document.getElementById('priceLuxury'),

        priceCompetitiveTax: document.getElementById('priceCompetitiveTax'),
        priceStandardTax: document.getElementById('priceStandardTax'),
        pricePremiumTax: document.getElementById('pricePremiumTax'),
        priceLuxuryTax: document.getElementById('priceLuxuryTax')
    };

    // Constants
    const WASTE_FACTOR = 1.1; // 10% waste

    // Formatting Function
    const formatCurrency = (value) => {
        return new Intl.NumberFormat('tr-TR', {
            style: 'currency',
            currency: 'TRY',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(value);
    };

    // Advanced Calculation Function
    const calculateMachineHourlyRate = () => {
        const cost = parseFloat(inputs.printerCost.value) || 0;
        const life = parseFloat(inputs.lifeYears.value) || 1;
        const maintenance = parseFloat(inputs.maintenanceCost.value) || 0;
        const uptimePercent = parseFloat(inputs.uptime.value) || 20;
        const powerW = parseFloat(inputs.powerConsumption.value) || 350;
        const electricityRate = parseFloat(inputs.electricityCost.value) || 4.75;
        const buffer = parseFloat(inputs.bufferFactor.value) || 1.1;

        // Hours per year based on uptime percentage
        const hoursPerYear = (365 * 24) * (uptimePercent / 100);

        // Depreciation per hour
        const depreciation = cost / (life * hoursPerYear);

        // Maintenance per hour
        const maintenanceHourly = maintenance / hoursPerYear;

        // Electricity per hour (kW * Rate)
        const electricityHourly = (powerW / 1000) * electricityRate;

        // Total
        const totalRate = (depreciation + maintenanceHourly + electricityHourly) * buffer;

        return totalRate.toFixed(2);
    };

    // Chart instance holder
    let costBreakdownChart = null;

    // Store calculated values for saving
    let currentCalculations = {
        costs: {},
        pricing: {}
    };

    // Calculation Function
    const calculate = () => {
        // Parse Inputs
        const materialCostPerKg = parseFloat(inputs.materialCost.value) || 0;
        const weight = parseFloat(inputs.partWeight.value) || 0;
        const printHrs = parseFloat(inputs.printHours.value) || 0;
        const printMins = parseFloat(inputs.printMinutes.value) || 0;
        const machineRate = parseFloat(inputs.machineHourlyRate.value) || 0;
        const laborMins = parseFloat(inputs.laborTime.value) || 0;
        const laborRate = parseFloat(inputs.laborHourlyRate.value) || 0;
        const hardware = parseFloat(inputs.hardwareCost.value) || 0;
        const packaging = parseFloat(inputs.packagingCost.value) || 0;
        const vat = parseFloat(inputs.vatRate.value) || 0;

        // Efficiency Factor (New Input)
        const materialEfficiency = parseFloat(inputs.materialEfficiency.value) || 1.1;

        // 1. Material Cost (with waste factor from input)
        const materialCost = (materialCostPerKg / 1000) * weight * materialEfficiency;

        // 2. Machine Cost
        const totalPrintHours = printHrs + (printMins / 60);
        const machineCost = totalPrintHours * machineRate;

        // 3. Labor Cost
        const laborCost = (laborMins / 60) * laborRate;

        // 4. Extra Costs (Split in Logic for Display, but Total is sum)
        const extraCost = hardware + packaging;

        // 5. Total Cost
        const totalCost = materialCost + machineCost + laborCost + extraCost;

        // Store calculated costs
        currentCalculations.costs = {
            material: materialCost,
            machine: machineCost,
            labor: laborCost,
            hardware: hardware,
            packaging: packaging,
            total: totalCost
        };

        // Update Breakdown Outputs
        outputs.resMaterialCost.innerText = formatCurrency(materialCost);
        outputs.resMachineCost.innerText = formatCurrency(machineCost);
        outputs.resLaborCost.innerText = formatCurrency(laborCost);

        // Separate Outputs for Hardware/Packaging if elements exist
        if (outputs.resHardwareCost) outputs.resHardwareCost.innerText = formatCurrency(hardware);
        if (outputs.resPackagingCost) outputs.resPackagingCost.innerText = formatCurrency(packaging);

        // Also keep resExtraCost if used anywhere
        if (outputs.resExtraCost) outputs.resExtraCost.innerText = formatCurrency(extraCost);

        outputs.resTotalCost.innerText = formatCurrency(totalCost);

        // --- Update Cost Breakdown Donut Chart ---
        const chartElement = document.getElementById('costBreakdownChart');
        const noDataMessage = document.getElementById('chartNoDataMessage');
        const chartContent = document.getElementById('chartContent');
        
        if (chartElement && window.Chart) {
            const dataValues = [materialCost, machineCost, laborCost, hardware + packaging];
            const labels = ['Malzeme', 'Makine', 'İşçilik', 'Ek Maliyetler'];
            const colors = ['#4285F4', '#34A853', '#FBBC04', '#EA4335'];

            // Avoid rendering if all zeros
            if (dataValues.every(v => v === 0) || totalCost === 0) {
                if (costBreakdownChart) {
                    costBreakdownChart.destroy();
                    costBreakdownChart = null;
                }
                // Show no data message
                if (noDataMessage) noDataMessage.style.display = 'flex';
                if (chartContent) chartContent.style.display = 'none';
            } else {
                // Hide no data message and show chart content
                if (noDataMessage) noDataMessage.style.display = 'none';
                if (chartContent) chartContent.style.display = 'block';
                
                const chartData = {
                    labels: labels,
                    datasets: [{
                        data: dataValues,
                        backgroundColor: colors,
                        borderWidth: 0,
                        cutout: '65%',
                        spacing: 0
                    }]
                };

                if (costBreakdownChart) {
                    costBreakdownChart.data = chartData;
                    costBreakdownChart.update();
                } else {
                    costBreakdownChart = new Chart(chartElement.getContext('2d'), {
                        type: 'doughnut',
                        data: chartData,
                        options: {
                            responsive: true,
                            maintainAspectRatio: true,
                            plugins: {
                                legend: {
                                    display: false
                                },
                                tooltip: {
                                    callbacks: {
                                        label: (context) => {
                                            const label = context.label || '';
                                            const value = context.raw || 0;
                                            const total = dataValues.reduce((sum, v) => sum + v, 0) || 1;
                                            const percent = ((value / total) * 100).toFixed(1);
                                            return `${label}: ${formatCurrency(value)} (${percent}%)`;
                                        }
                                    }
                                }
                            }
                        }
                    });
                }
                
                // Update center total amount
                const donutTotalAmount = document.getElementById('donutTotalAmount');
                if (donutTotalAmount) {
                    donutTotalAmount.innerText = formatCurrency(totalCost);
                }
                
                // Update custom legend
                updateChartLegend(labels, dataValues, colors, totalCost);
                
                // Update summary section
                updateChartSummary(totalCost, dataValues, labels);
            }
        }

        // 6. Calculate Pricing Tiers (Profit Margin Logic)
        // Standard Price uses the Slider Value
        const userMarginPercent = parseFloat(inputs.marginSlider.value); // e.g., 40 for 40%

        // Calculate price with markup multiplier (markup = cost multiplier)
        // Slider value represents markup percentage (e.g., 40% = 1.40x multiplier)
        const calculateTierWithMarkup = (markup) => {
            const priceExclTax = totalCost * markup;
            const priceInclTax = priceExclTax * (1 + (vat / 100));
            return { priceExclTax, priceInclTax };
        };

        // Fixed pricing tiers using markup multipliers (more intuitive and stable)
        // Competitive: 1.25x cost (25% markup)
        // Standard: User-defined markup from slider (e.g., 40% = 1.40x)
        // Premium: 1.75x cost (75% markup)
        // Luxury: 2.5x cost (150% markup)
        const competitive = calculateTierWithMarkup(1.25);  // 1.25x cost
        const standardMarkup = 1 + (userMarginPercent / 100); // Convert % to multiplier (e.g., 40% = 1.40)
        const mainTier = calculateTierWithMarkup(standardMarkup); // User slider
        const premium = calculateTierWithMarkup(1.75);      // 1.75x cost
        const luxury = calculateTierWithMarkup(2.5);       // 2.5x cost

        // Update Pricing Outputs
        // Main (Standard Display)
        if (outputs.priceStandard) {
            outputs.priceStandard.innerText = formatCurrency(mainTier.priceExclTax);
        }
        if (outputs.priceStandardTax) {
            outputs.priceStandardTax.innerText = `+KDV: ${formatCurrency(mainTier.priceInclTax)}`;
        }

        // Competitive (Small Box)
        if (outputs.priceCompetitive) {
            outputs.priceCompetitive.innerText = formatCurrency(competitive.priceExclTax);
        }
        if (outputs.priceCompetitiveTax) {
            outputs.priceCompetitiveTax.innerText = `+KDV: ${formatCurrency(competitive.priceInclTax)}`;
        }

        // Premium (Small Box)
        if (outputs.pricePremium) {
            outputs.pricePremium.innerText = formatCurrency(premium.priceExclTax);
        }
        if (outputs.pricePremiumTax) {
            outputs.pricePremiumTax.innerText = `+KDV: ${formatCurrency(premium.priceInclTax)}`;
        }

        // Luxury (Small Box)
        if (outputs.priceLuxury) {
            outputs.priceLuxury.innerText = formatCurrency(luxury.priceExclTax);
        }
        if (outputs.priceLuxuryTax) {
            outputs.priceLuxuryTax.innerText = `+KDV: ${formatCurrency(luxury.priceInclTax)}`;
        }

        // Store calculated pricing
        currentCalculations.pricing = {
            competitive: competitive,
            standard: mainTier,
            premium: premium,
            luxury: luxury
        };

        // Update Slider Display Text
        if (inputs.marginDisplay) {
            inputs.marginDisplay.innerText = `%${inputs.marginSlider.value}`;
        }
    };

    // Update Chart Legend Function
    const updateChartLegend = (labels, values, colors, total) => {
        const legendContainer = document.getElementById('chartLegend');
        if (!legendContainer) return;
        
        legendContainer.innerHTML = '';
        
        labels.forEach((label, index) => {
            const value = values[index];
            const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : 0;
            
            const legendItem = document.createElement('div');
            legendItem.className = 'legend-item';
            
            legendItem.innerHTML = `
                <div class="legend-label">
                    <div class="legend-color-dot" style="background-color: ${colors[index]}"></div>
                    <span class="legend-category">${label}</span>
                </div>
                <div class="legend-values">
                    <span class="legend-amount">${formatCurrency(value)}</span>
                    <span class="legend-percentage" style="color: ${colors[index]}">${percentage}%</span>
                </div>
            `;
            
            legendContainer.appendChild(legendItem);
        });
    };
    
    // Update Chart Summary Function
    const updateChartSummary = (totalCost, values, labels) => {
        const summaryAmount = document.getElementById('summaryAmount');
        const summaryInfo = document.getElementById('summaryInfo');
        const summarySubtitle = document.getElementById('summarySubtitle');
        
        if (summaryAmount) {
            summaryAmount.innerText = formatCurrency(totalCost);
        }
        
        if (summarySubtitle) {
            const componentCount = values.filter(v => v > 0).length;
            summarySubtitle.innerText = `${componentCount} maliyet bileşenleri`;
        }
        
        if (summaryInfo) {
            // Find the largest cost component
            let maxValue = 0;
            let maxIndex = 0;
            values.forEach((value, index) => {
                if (value > maxValue) {
                    maxValue = value;
                    maxIndex = index;
                }
            });
            
            const maxPercentage = totalCost > 0 ? ((maxValue / totalCost) * 100).toFixed(1) : 0;
            summaryInfo.innerText = `En büyük: ${labels[maxIndex]} (${maxPercentage}%)`;
        }
    };

    // Slider Listener
    if (inputs.marginSlider) {
        inputs.marginSlider.addEventListener('input', calculate);
    }

    // Event Listeners
    Object.values(inputs).forEach(input => {
        if (input) input.addEventListener('input', calculate);
    });

    // Material Type Change Listener
    inputs.materialType.addEventListener('change', (e) => {
        const selectedType = e.target.value;
        if (MATERIAL_PRICES[selectedType]) {
            inputs.materialCost.value = MATERIAL_PRICES[selectedType];
            calculate();
        }
    });

    // (Replaced by new listeners below)

    // Reset printer profile to custom if manual rate input
    if (inputs.machineHourlyRate) {
        inputs.machineHourlyRate.addEventListener('input', () => {
            if (inputs.printerProfile) inputs.printerProfile.value = 'custom';
        });
    }

    // Initial Calculation
    calculate();

    // Toggle Advanced Settings
    // Toggle Advanced Settings
    inputs.toggleAdvancedSettings.addEventListener('click', () => {
        inputs.advancedSettings.classList.toggle('hidden');
        // Rotate Chevron Icon
        const icon = inputs.toggleAdvancedSettings.querySelector('.toggle-icon');
        if (icon) {
            inputs.advancedSettings.classList.contains('hidden')
                ? icon.style.transform = 'rotate(0deg)'
                : icon.style.transform = 'rotate(180deg)';
        }
    });

    // Toggle IBAN Settings
    if (inputs.toggleIbanSettings) {
        inputs.toggleIbanSettings.addEventListener('click', () => {
            inputs.ibanSettings.classList.toggle('hidden');
        });
    }

    // Listen to Advanced Inputs to update Machine Hourly Rate
    const advancedInputKeys = ['printerCost', 'lifeYears', 'maintenanceCost', 'uptime', 'powerConsumption', 'electricityCost', 'bufferFactor'];
    advancedInputKeys.forEach(key => {
        if (inputs[key]) {
            inputs[key].addEventListener('input', () => {
                const newRate = calculateMachineHourlyRate();
                inputs.machineHourlyRate.value = newRate;
                // If using detailed calc, typically we set profile to custom
                if (inputs.printerProfile.value !== 'custom') {
                    inputs.printerProfile.value = 'custom';
                }
                calculate();
            });
        }
    });

    // Printer Profile Constants (Detailed)
    const PRINTER_DEFAULTS = {
        'ender3s1pro': { cost: 15000, power: 110, life: 3, maintenance: 1500, uptime: 40 },
        'bambulabp2s': { cost: 46500, power: 350, life: 3, maintenance: 3800, uptime: 40 }
    };

    // Update Printer Profile logic to populate defaults
    inputs.printerProfile.addEventListener('change', (e) => {
        const selectedProfile = e.target.value;
        if (PRINTER_DEFAULTS[selectedProfile]) {
            const defaults = PRINTER_DEFAULTS[selectedProfile];
            inputs.printerCost.value = defaults.cost;
            inputs.powerConsumption.value = defaults.power;
            inputs.lifeYears.value = defaults.life;
            inputs.maintenanceCost.value = defaults.maintenance;
            inputs.uptime.value = defaults.uptime;

            // Recalculate rate based on these new defaults
            const newRate = calculateMachineHourlyRate();
            inputs.machineHourlyRate.value = newRate;
            calculate();
        } else if (selectedProfile === 'custom') {
            // Keep current values or reset? Keep current.
        }
    });

    // Initial Trigger for Defaults
    if (inputs.printerProfile) {
        inputs.printerProfile.dispatchEvent(new Event('change'));
    }

    // Helper function to format currency for display
    const formatCurrencyDisplay = (value) => {
        return new Intl.NumberFormat('tr-TR', {
            style: 'currency',
            currency: 'TRY',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(value);
    };

    // Helper function to get printer name
    const getPrinterName = (profile) => {
        const names = {
            'bambulabp2s': 'BambuLab P2S',
            'ender3s1pro': 'Creality Ender 3 S1 Pro',
            'custom': 'Genel / Özel'
        };
        return names[profile] || profile;
    };

    // Create cost distribution chart in template
    const createCostChart = (costs) => {
        const chartContainer = document.getElementById('quoteBarChart');
        const legendContainer = document.getElementById('quoteChartLegend');
        
        if (!chartContainer || !legendContainer) return;

        const costData = [
            { label: 'Malzeme', value: costs.material || 0, color: '#3b82f6' },
            { label: 'Makine', value: costs.machine || 0, color: '#f97316' },
            { label: 'İşçilik', value: costs.labor || 0, color: '#10b981' },
            { label: 'Donanım', value: costs.hardware || 0, color: '#8b5cf6' },
            { label: 'Paketleme', value: costs.packaging || 0, color: '#f59e0b' }
        ].filter(item => item.value > 0);

        const total = costs.total || 1;
        const maxValue = Math.max(...costData.map(d => d.value), 1);

        // Create bar chart
        chartContainer.innerHTML = '';
        const chartHTML = costData.map(item => {
            const percentage = ((item.value / total) * 100).toFixed(1);
            const barWidth = (item.value / maxValue) * 100;
            return `
                <div style="margin-bottom: 20px;">
                    <div style="display: flex; justify-content: space-between; margin-bottom: 6px; font-size: 13px;">
                        <span style="font-weight: 600; color: #1a1a1a;">${item.label}</span>
                        <span style="font-weight: 700; color: #1a1a1a;">${formatCurrencyDisplay(item.value)}</span>
                    </div>
                    <div style="background: #e5e7eb; height: 24px; border-radius: 12px; overflow: hidden; position: relative;">
                        <div style="background: ${item.color}; height: 100%; width: ${barWidth}%; border-radius: 12px; transition: width 0.3s;"></div>
                        <div style="position: absolute; right: 8px; top: 50%; transform: translateY(-50%); font-size: 11px; font-weight: 600; color: #1a1a1a;">${percentage}%</div>
                    </div>
                </div>
            `;
        }).join('');

        chartContainer.innerHTML = chartHTML;

        // Create legend
        legendContainer.innerHTML = '';
        const legendHTML = costData.map(item => {
            const percentage = ((item.value / total) * 100).toFixed(1);
            return `
                <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 16px;">
                    <div style="width: 16px; height: 16px; background: ${item.color}; border-radius: 4px;"></div>
                    <div style="flex: 1;">
                        <div style="font-size: 13px; font-weight: 600; color: #1a1a1a;">${item.label}</div>
                        <div style="font-size: 11px; color: #666;">${percentage}%</div>
                    </div>
                </div>
            `;
        }).join('');

        legendContainer.innerHTML = legendHTML;
    };

    // Generate quote preview
    const generateQuotePreview = async () => {
        try {
            // Get template element
            const template = document.getElementById('quoteTemplate');
            if (!template) {
                showNotification('Hata: Template bulunamadı!', 'error');
                return;
            }

            // Get all data
            const projectName = document.getElementById('projectName')?.value || 'Proje';
            const printerProfile = inputs.printerProfile?.value || 'custom';
            const materialType = inputs.materialType?.value || 'PLA';
            const partWeight = parseFloat(inputs.partWeight?.value) || 0;
            const printHours = parseFloat(inputs.printHours?.value) || 0;
            const printMinutes = parseFloat(inputs.printMinutes?.value) || 0;
            const laborTime = parseFloat(inputs.laborTime?.value) || 0;
            const vatRate = parseFloat(inputs.vatRate?.value) || 0;

            const costs = currentCalculations.costs || {};
            const pricing = currentCalculations.pricing || {};

            // Get IBAN information (optional)
            const bankName = inputs.bankName?.value?.trim() || '';
            const ibanNumber = inputs.ibanNumber?.value?.trim() || '';
            const recipientName = inputs.recipientName?.value?.trim() || '';
            const paymentAmount = parseFloat(inputs.paymentAmount?.value) || 0;

            // Format print time
            const totalPrintMinutes = (printHours * 60) + printMinutes;
            const printTimeStr = totalPrintMinutes > 0 
                ? `${Math.floor(totalPrintMinutes / 60)}s ${totalPrintMinutes % 60}dk`
                : '0dk';

            // Populate template
            const date = new Date();
            const dateStr = date.toLocaleDateString('tr-TR', { 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
            });

            document.getElementById('quoteDate').textContent = dateStr;
            document.getElementById('quoteProjectName').textContent = projectName || 'Proje Adı';
            document.getElementById('quotePrinter').textContent = getPrinterName(printerProfile);
            document.getElementById('quoteMaterial').textContent = materialType;
            
            document.getElementById('quotePriceCompetitive').textContent = formatCurrencyDisplay(pricing.competitive?.priceExclTax || 0);
            document.getElementById('quotePriceCompetitiveTax').textContent = `KDV Dahil: ${formatCurrencyDisplay(pricing.competitive?.priceInclTax || 0)}`;
            
            document.getElementById('quotePriceStandard').textContent = formatCurrencyDisplay(pricing.standard?.priceExclTax || 0);
            document.getElementById('quotePriceStandardTax').textContent = `KDV Dahil: ${formatCurrencyDisplay(pricing.standard?.priceInclTax || 0)}`;
            
            document.getElementById('quotePricePremium').textContent = formatCurrencyDisplay(pricing.premium?.priceExclTax || 0);
            document.getElementById('quotePricePremiumTax').textContent = `KDV Dahil: ${formatCurrencyDisplay(pricing.premium?.priceInclTax || 0)}`;
            
            document.getElementById('quotePriceLuxury').textContent = formatCurrencyDisplay(pricing.luxury?.priceExclTax || 0);
            document.getElementById('quotePriceLuxuryTax').textContent = `KDV Dahil: ${formatCurrencyDisplay(pricing.luxury?.priceInclTax || 0)}`;

            document.getElementById('quoteCostMaterial').textContent = formatCurrencyDisplay(costs.material || 0);
            document.getElementById('quoteCostMachine').textContent = formatCurrencyDisplay(costs.machine || 0);
            document.getElementById('quoteCostLabor').textContent = formatCurrencyDisplay(costs.labor || 0);
            document.getElementById('quoteCostHardware').textContent = formatCurrencyDisplay(costs.hardware || 0);
            document.getElementById('quoteCostPackaging').textContent = formatCurrencyDisplay(costs.packaging || 0);
            document.getElementById('quoteCostTotal').textContent = formatCurrencyDisplay(costs.total || 0);

            document.getElementById('quoteWeight').textContent = `${partWeight} g`;
            document.getElementById('quotePrintTime').textContent = printTimeStr;
            document.getElementById('quoteLaborTime').textContent = `${laborTime} dk`;
            document.getElementById('quoteVAT').textContent = `%${vatRate}`;

            // Update IBAN information in template (if provided)
            const ibanSection = document.getElementById('quoteIbanSection');
            if (ibanSection) {
                if (bankName || ibanNumber || recipientName || paymentAmount > 0) {
                    ibanSection.style.display = 'block';
                    document.getElementById('quoteBankName').textContent = bankName || '-';
                    document.getElementById('quoteIbanNumber').textContent = ibanNumber || '-';
                    document.getElementById('quoteRecipientName').textContent = recipientName || '-';
                    document.getElementById('quotePaymentAmount').textContent = paymentAmount > 0 ? formatCurrencyDisplay(paymentAmount) : '-';
                } else {
                    ibanSection.style.display = 'none';
                }
            }

            // Create chart
            createCostChart(costs);

            // Wait for rendering
            await new Promise(resolve => setTimeout(resolve, 200));

            // Convert to canvas for preview
            const canvas = await html2canvas(template, {
                scale: 1.5,
                backgroundColor: '#ffffff',
                useCORS: true,
                logging: false
            });

            // Show preview
            const previewContainer = document.getElementById('previewContainer');
            const previewImg = document.createElement('img');
            previewImg.src = canvas.toDataURL('image/png');
            previewImg.style.width = '100%';
            previewImg.style.height = 'auto';
            previewContainer.innerHTML = '';
            previewContainer.appendChild(previewImg);

            // Store canvas and data for download
            window.quoteCanvas = canvas;
            window.quoteData = {
                projectName,
                date,
                costs,
                pricing,
                printerProfile,
                materialType,
                bankName,
                ibanNumber,
                recipientName,
                paymentAmount
            };

            // Save data to localStorage
            const quoteData = {
                timestamp: date.toISOString(),
                projectName: projectName,
                printerProfile: printerProfile,
                materialType: materialType,
                costs: costs,
                pricing: pricing
            };
            const savedQuotes = JSON.parse(localStorage.getItem('savedQuotes') || '[]');
            savedQuotes.push(quoteData);
            localStorage.setItem('savedQuotes', JSON.stringify(savedQuotes));

            // Show modal
            const modal = document.getElementById('previewModal');
            modal.style.display = 'flex';
            lucide.createIcons();

        } catch (error) {
            console.error('Error generating preview:', error);
            showNotification('Hata: Önizleme oluşturulurken bir sorun oluştu!', 'error');
        }
    };

    // Download PDF
    const downloadPDF = async () => {
        try {
            const canvas = window.quoteCanvas;
            if (!canvas) return;

            let jsPDFClass = null;
            if (window.jspdf && window.jspdf.jsPDF) {
                jsPDFClass = window.jspdf.jsPDF;
            } else if (window.jsPDF) {
                jsPDFClass = window.jsPDF;
            }

            if (!jsPDFClass) {
                showNotification('PDF kütüphanesi yüklenemedi!', 'error');
                return;
            }

            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDFClass('p', 'mm', 'a4');
            
            const imgWidth = 210;
            const pageHeight = 297;
            const imgHeight = (canvas.height * imgWidth) / canvas.width;
            let heightLeft = imgHeight;
            let position = 0;

            pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
            heightLeft -= pageHeight;

            while (heightLeft >= 0) {
                position = heightLeft - imgHeight;
                pdf.addPage();
                pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
                heightLeft -= pageHeight;
            }

            const data = window.quoteData;
            const sanitizedProjectName = data.projectName.replace(/[^a-z0-9]/gi, '_').toLowerCase();
            const timestamp = data.date.toISOString().replace(/[:.]/g, '-').slice(0, 19);
            const filename = `teklif_${sanitizedProjectName}_${timestamp}.pdf`;

            pdf.save(filename);
            showNotification('PDF başarıyla indirildi!', 'success');
        } catch (error) {
            console.error('Error downloading PDF:', error);
            showNotification('PDF indirilirken hata oluştu!', 'error');
        }
    };

    // Download Image
    const downloadImage = () => {
        try {
            const canvas = window.quoteCanvas;
            if (!canvas) return;

            const data = window.quoteData;
            const sanitizedProjectName = data.projectName.replace(/[^a-z0-9]/gi, '_').toLowerCase();
            const timestamp = data.date.toISOString().replace(/[:.]/g, '-').slice(0, 19);
            const filename = `teklif_${sanitizedProjectName}_${timestamp}.png`;

            canvas.toBlob((blob) => {
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = filename;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
                showNotification('Görsel başarıyla indirildi!', 'success');
            }, 'image/png');
        } catch (error) {
            console.error('Error downloading image:', error);
            showNotification('Görsel indirilirken hata oluştu!', 'error');
        }
    };

    // Download Both
    const downloadBoth = async () => {
        await downloadPDF();
        setTimeout(() => downloadImage(), 500);
    };

    // Save Quote Functionality - Show Preview
    const saveQuote = async () => {
        showNotification('Teklif oluşturuluyor...', 'success');
        await generateQuotePreview();
    };

    // Notification function
    const showNotification = (message, type = 'success') => {
        // Remove existing notification if any
        const existing = document.querySelector('.notification');
        if (existing) existing.remove();

        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#10b981' : '#ef4444'};
            color: white;
            padding: 16px 24px;
            border-radius: 12px;
            font-weight: 600;
            font-size: 14px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
            z-index: 10000;
            animation: slideIn 0.3s ease-out;
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease-out';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    };

    // Add CSS animations for notification
    if (!document.querySelector('#notification-styles')) {
        const style = document.createElement('style');
        style.id = 'notification-styles';
        style.textContent = `
            @keyframes slideIn {
                from {
                    transform: translateX(100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
            @keyframes slideOut {
                from {
                    transform: translateX(0);
                    opacity: 1;
                }
                to {
                    transform: translateX(100%);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
    }

    // Attach event listener to save button
    const saveButton = document.querySelector('.save-btn');
    if (saveButton) {
        saveButton.addEventListener('click', saveQuote);
    }

    // Modal event listeners
    const modal = document.getElementById('previewModal');
    const closeModal = document.getElementById('closePreviewModal');
    const downloadPDFBtn = document.getElementById('downloadPDF');
    const downloadImageBtn = document.getElementById('downloadImage');
    const downloadBothBtn = document.getElementById('downloadBoth');

    if (closeModal) {
        closeModal.addEventListener('click', () => {
            modal.style.display = 'none';
        });
    }

    if (modal) {
        const overlay = modal.querySelector('.preview-modal-overlay');
        if (overlay) {
            overlay.addEventListener('click', () => {
                modal.style.display = 'none';
            });
        }
    }

    if (downloadPDFBtn) {
        downloadPDFBtn.addEventListener('click', downloadPDF);
    }

    if (downloadImageBtn) {
        downloadImageBtn.addEventListener('click', downloadImage);
    }

    if (downloadBothBtn) {
        downloadBothBtn.addEventListener('click', downloadBoth);
    }
});
