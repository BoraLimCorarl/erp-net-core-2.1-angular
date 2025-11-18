import { PermissionCheckerService } from '@abp/auth/permission-checker.service';
import { FeatureCheckerService } from '@abp/features/feature-checker.service';
import { LocalizationService } from '@abp/localization/localization.service';
import { MessageService } from '@abp/message/message.service';
import { AbpMultiTenancyService } from '@abp/multi-tenancy/abp-multi-tenancy.service';
import { NotifyService } from '@abp/notify/notify.service';
import { SettingService } from '@abp/settings/setting.service';
import { Injector } from '@angular/core';
import { AppConsts } from '@shared/AppConsts';
import { AppUrlService } from '@shared/common/nav/app-url.service';
import { AppSessionService } from '@shared/common/session/app-session.service';
import { AppUiCustomizationService } from '@shared/common/ui/app-ui-customization.service';
import { PrimengTableHelper } from 'shared/helpers/PrimengTableHelper';
import * as moment from 'moment';
import { Location } from '@angular/common';
import { BsDatepickerConfig } from 'ngx-bootstrap';
import { Moment } from 'moment';
import * as _ from 'lodash';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { TokenService } from '@node_modules/abp-ng2-module/dist/src/auth/token.service';
import { finalize } from 'rxjs/operators';

export abstract class AppComponentBase {
    pdfSizePrintLandscape = 1080 + 70; //70 is contain padding
    minusSubLength = 4;
    objectKeys = Object.keys;
    defaultTR_TH_Height = 39;
    thMinusWidthDefault = 5;
    defaultMaxHeight = 297;
    defaultMaxHeightList = 300;
    defaultVirtualScroll = 65;
    defaultMinHeightSidebar = 100;
    defaultTableHeight = '650px';
    innerHeight: number = 0;
   // innerHeightListItem: number = 0;
    debounceTime: number = 1000;
    maxResultCount: number = 25;
    localizationSourceName = AppConsts.localization.defaultLocalizationSourceName;
    corarlApp: string = " - Corarl ERP";
    localization: LocalizationService;
    permission: PermissionCheckerService;
    feature: FeatureCheckerService;
    notify: NotifyService;
    setting: SettingService;
    message: MessageService;
    multiTenancy: AbpMultiTenancyService;
    appSession: AppSessionService;
    primengTableHelper: PrimengTableHelper;
    ui: AppUiCustomizationService;
    appUrlService: AppUrlService;
    location: Location;
    formatDate: string;
    theme: string = "theme-blue"; //There are 6 color schemes: theme-default, theme-green, theme-blue, theme-dark-blue, theme-red, theme-orange
    currency: string;
    currencyFormat: string;
    defaultCurrency: string = "USD";
    defaultDateFormat: string = "dd/MM/yyyy";
    defaultDateTimeFormat: string = "dd/MM/yyyy hh:mm a";
    numberFormat: string;
    bsConfig: Partial<BsDatepickerConfig>;
    countryCode: string = 'kh';
    roundingDigit: number;
    roundingDigitUnitCost: number;
    //toggleMenuFooter: boolean = false;
    isSplitCashCreditPayment: boolean;
    useDefaultAccount: boolean;
    hasAccountingFeature: boolean;
    hasTaxFeature: boolean;
    hasClassFeature: boolean;
    enableAutoCalculationFeature: boolean;
    hasItemFeatureTrackSerials  : boolean;
    hasItemFeatureTrackExpiations  : boolean;
    hasItemFeatureTrackBatchs  : boolean;
    hasItemFeatureTrackReorderPoints  : boolean;
    hasCompanyProfileFeatureMultiCurrencies : boolean;
    hasProductionFeature : boolean;
    constructor(injector: Injector) {
        this.localization = injector.get(LocalizationService);
        this.permission = injector.get(PermissionCheckerService);
        this.feature = injector.get(FeatureCheckerService);
        this.notify = injector.get(NotifyService);
        this.setting = injector.get(SettingService);
        this.location = injector.get(Location);
        this.message = injector.get(MessageService);
        this.multiTenancy = injector.get(AbpMultiTenancyService);
        this.appSession = injector.get(AppSessionService);
        this.ui = injector.get(AppUiCustomizationService);
        this.appUrlService = injector.get(AppUrlService);
        this.primengTableHelper = new PrimengTableHelper();
        
        //set default theme color for date picker
        this.formatDate = this.appSession.tenant ? (this.appSession.tenant.formatDate ? this.appSession.tenant.formatDate.web : this.defaultDateFormat) : this.defaultDateFormat;
        this.currency = this.appSession.tenant ? (this.appSession.tenant.currency ? this.appSession.tenant.currency.code : this.currencyFormat) : this.currencyFormat;
        this.numberFormat = this.appSession.tenant ? (this.appSession.tenant.formatNumber ? this.appSession.tenant.formatNumber.web : this.numberFormat) : this.numberFormat;
        this.roundingDigit = this.appSession.tenant ? (this.appSession.tenant.accountCycle ? this.appSession.tenant.accountCycle.roundingDigit : 2) : 2;
        this.roundingDigitUnitCost = this.appSession.tenant ? (this.appSession.tenant.accountCycle ? this.appSession.tenant.accountCycle.roundingDigitUnitCost : 2) : 2;
        this.bsConfig = Object.assign({}, { containerClass: this.theme, dateInputFormat: this.formatDate.toUpperCase() });
        this.isSplitCashCreditPayment = this.appSession.tenant != undefined && this.appSession.tenant.splitCashCreditPayment;
        this.useDefaultAccount = this.appSession.tenant != undefined && this.appSession.tenant.useDefaultAccount;

        this.hasAccountingFeature = this.feature.isEnabled("App.AccountingFeature");
        this.hasProductionFeature = this.feature.isEnabled("App.ProductionFeature");
        this.enableAutoCalculationFeature = this.feature.isEnabled("App.ReportFeature.AutoCalculation");
        this.hasClassFeature = this.feature.isEnabled("App.SetupFeatureClass");
        this.hasTaxFeature = this.feature.isEnabled("App.SetupFeatureTaxs");
        this.hasItemFeatureTrackSerials = this.feature.isEnabled("App.TrackSerials");
        this.hasItemFeatureTrackExpiations = this.feature.isEnabled("App.SetupFeatureTrackExpiations");
        this.hasItemFeatureTrackBatchs = this.feature.isEnabled("App.SetupFeatureTrackBatchs");
        this.hasItemFeatureTrackReorderPoints = this.feature.isEnabled("App.TrackReorderPoints");
        this.hasCompanyProfileFeatureMultiCurrencies = this.feature.isEnabled("App.SetupFeatureMultiCurrencies");
        //let titleService = injector.get(Title);
        //titleService.setTitle(this.appSession.application.name);
        this.setFavicon();
    }

    get exchangeLossGainKey() {
        return "Exchange Loss/Gain by System";
    }

    setFavicon() {
        if (this.appSession.application.name) {
            this.corarlApp = " - " + this.appSession.application.name;            
        }
        let link = document.querySelector("link[rel*='icon']") as HTMLLinkElement;
        if (link) {
            link.setAttribute("href", this.appSession.application.icon);
        }
        else {
            let link = document.createElement('link') as HTMLLinkElement;
            link.setAttribute("type", 'image/x-icon');
            link.setAttribute("rel", 'shortcut icon');
            link.setAttribute("href", this.appSession.application.icon);
            document.getElementsByTagName('head')[0].appendChild(link);
        }
    };

    l(key: string, ...args: any[]): string {
        args.unshift(key);
        args.unshift(this.localizationSourceName);
        return this.ls.apply(this, args);
    }

    ls(sourcename: string, key: string, ...args: any[]): string {
        let localizedText = this.localization.localize(key, sourcename);

        if (!localizedText) {
            localizedText = key;
        }

        if (!args || !args.length) {
            return localizedText;
        }

        args.unshift(localizedText);
        return abp.utils.formatString.apply(this, args);
    }

    isGranted(permissionName: string): boolean {
        return this.permission.isGranted(permissionName);
    }

    isGrantedAny(...permissions: string[]): boolean {
        if (!permissions) {
            return false;
        }

        for (const permission of permissions) {
            if (this.isGranted(permission)) {
                return true;
            }
        }

        return false;
    }

    s(key: string): string {
        return abp.setting.get(key);
    }

    appRootUrl(): string {
        return this.appUrlService.appRootUrl;
    }

    //Show Print Dialog
    protected showPrint(printContentHTML: string, pageHeaderHTML: string, pageFooterHTML: string, showFooter: boolean = false, printCopies: number = 1) {

        let popupWin;
        popupWin = window.open('', '_blank', 'top=0,left=0,height=100%,width=auto,');
        popupWin.document.open();

        let printScript = "window.print();";
        if (printCopies > 1) {
            for (var p = 2; p <= printCopies; p++) {
                printScript += "window.print();";
            }
        }

        let content = `
            <!doctype html>
            <html lang="en" dir="ltr">            
            <head>
                <meta charset="utf-8">
                <title></title>
                <style>
                    
                    html, body {
                        font-family: "Roboto", sans-serif, 'Battambang', 'Khmer OS Battambang' !important;
                        font-size: 10px; 
                        margin: 0;
                        padding: 0;
                        line-height: 14px;
                    }

                    table { border-collapse: collapse; width: 100%; }
                    td, th { text-align: left; vertical-align: top; background-color: transparent; }

                    .font-18 { font-size: 18px; line-height: 22px; }
                    .font-16 { font-size: 16px; line-height: 16px; }
                    .font-14 { font-size: 14px; }
                    .font-12 { font-size: 12px; }

                    .pull-left { dispaly: inline-block; float: left; }
                    .pull-right { dispaly: inline-block; float: right; }

                    .bold { font-weight: bold; }

                    .text-center { text-align: center; }
                    .text-right { text-align: right; }
                    .background-color { background-color: #ddd; }

                    .border { border: 1px dotted #000; }
                    .border-top { border-top: 1px dotted #000; }
                    .border-right { border-right: 1px dotted #000; }
                    .border-bottom { border-bottom: 1px dotted #000; }
                    .border-left { border-left: 1px dotted #000; }

                    .stamp {
                        transform: rotate(12deg);
	                    color: #555;
	                    font-size: 3rem;
	                    font-weight: 700;
	                    /*border: 0.25rem solid #555;
                        border-radius: 1rem;*/
	                    display: inline-block;
	                    text-transform: uppercase;
	                    font-family: 'Courier';
	                    /*-webkit-mask-image: url('https://s3-us-west-2.amazonaws.com/s.cdpn.io/8399/grunge.png');
                        -webkit-mask-size: 944px 604px;
                        mix-blend-mode: multiply;*/
                        padding: 20px;
                        margin: 0px auto;
                        top: -150px;
                        position: relative;
                        opacity: 0.7;
                        z-index: -1;
                    }

                    .is-nope {
                        color: #D23;
                        border: 0.5rem double #D23;
                        transform: rotate(3deg);
	                    -webkit-mask-position: 2rem 3rem;
                        font-size: 2rem;  
                    }

                    .is-approved {
	                    color: #0A9928;
	                    border: 0.5rem solid #0A9928;
	                    -webkit-mask-position: 13rem 6rem;
	                    transform: rotate(-14deg);
                        border-radius: 0;
                    } 

                    .is-draft {
	                    color: #dedede;
	                    /*border: 1rem double #dedede;
                        border-radius: 0;*/
	                    transform: rotate(-45deg);
                        font-size: 6rem;
                        font-family: "Open sans", Helvetica, Arial, sans-serif;
                        
                    } 

                    .page-header-space, .page-footer-space { display: none; }
                    .page-header, .page-header-space { height: ${pageHeaderHTML != undefined && pageHeaderHTML != "" ? 1.68 : 0 }cm; }
                    .page-footer, .page-footer-space { height: ${pageFooterHTML != undefined && pageFooterHTML != "" ? 1 : 0 }cm;}                    
                    .page-header { top: 0; width: 100%; }
                    .page-footer { bottom: 0; width: 100%; }

                    .page-body { border-collapse: collapse; width: 100%; /*table-layout: fixed;*/ }
                    .page-body>thead { display: table-header-group; }
                    .page-body>tfoot { display: table-footer-group; }
                    
                    .content { padding : 0; }
                    .content table { border-collapse: collapse; width: 100%; /*table-layout: fixed;*/ }
                    .content thead { display: table-header-group; }
                    .content tfoot { display: table-footer-group; }
                    .content table.border, .content .border th, .content .border td { border: 1px solid #aaa; }
                    .content tr { page-break-inside: avoid; page-break-after: auto; }
                    .content th, .content td { padding: 3px }
                   
                    .charge { padding: 8px 3px; }
                    .page-break { display: none; page-break-after: always; }

                    @media print {
                        .page-header-space, .page-footer-space { display: table-cell; }
                        .page-header, .page-footer { position: fixed; }
                    }
                </style>
                
            </head>
            <body onload="${printScript} window.close();">
                <div class="page-header">${pageHeaderHTML}</div>
                <table class="page-body">
                    <thead>
                        <tr>
                            <td><div class="page-header-space"></div></td>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td class="content">
                                ${printContentHTML}
                            </td>
                        </tr>
                    </tbody>`;

        if (showFooter) {
            content += `<tfoot>
                        <tr>
                            <td>
                                <div class="page-footer-space"></div>
                            </td>
                        </tr>
                    < /tfoot>`;
        }

        content += `</table>`;

        if (showFooter) {
            content += `<div class="page-footer">${pageFooterHTML}</div>`;
        }
        content += `               
            </body>
            </html>`;
        popupWin.document.write(content);
        popupWin.document.close();
    }


    //Functionality for check dynamic object property
    // @Ex: "Item.ItemName" => object 
    displayObjPropertyName(obj: Object, col: string): string {
        if (!obj || !col) return "";
        let cols = col.split(".");
        let key = "";
        let value;
        //console.log(obj);
        if (cols.length > 1) {
            for (let i of cols) {
                let name = _.camelCase(i);
                //console.log(name);
                value = value ? value[name] : obj[name];
            }
        }
        //console.log(value);
        return value;
    }

    // General return property name 
    displayPropertyName(obj: Object, col: string, key: string = null): string {
        if (!obj || !col) return "";
        let pName = _.camelCase(col);
        if (key != null) {
            return obj[pName][key];
        }
        return obj[pName];
    }

    // Functionality to display of array 
    getPropertyNameInArray(list: Array<any>, valueProperty: string): string {
        if (list == null || list.length == 0) return;
        let result = "";
        for (let i = 0; i < list.length; i++) {
            if (list[i].propertyName == valueProperty) {
                result = list[i].value;
                break;
            }
        }
        return result;
    }
    /**
     * Functionality to check value decimal with 2 digit 
     * @param value: any
     */
    validateTwoDecimal(value: any) {
        if (value) {
            let regex = /^\d+(\.\d{0,2})?$/g;
            let string = value.toString();
            if (!regex.test(string)) {
                return true;
            }
            return false;
        } else {
            return false;
        }
    }

    /* Functionality to Back previouse page */
    backToPrevious(): void {
        this.location.back();
    }

    /**
     * Functionality for check existing value
     * return with bool
     * @param array: array of list 
     * @param key: key search in array list
     * @param value: value for compare in array list 
     * @Huy Sokhom
     */
    checkIfExist(array: Array<any>, key: string, value: any): Exist {
        let bool = false;
        let indexKey = -1;
        let result = {
            key: indexKey,
            bool: bool
        };
        if (!array || array.length == 0 || !key) return result;
        for (let i of array) {
            indexKey++;
            if (i[key] === value) {
                result.bool = true;
                result.key = indexKey;
                return result;
            }
        }
        return result;
    }
    checkIfExistNo(array: Array<any>, key: string, value: any, key1: string, value1: any): Exist {
        let bool = false;
        let indexKey = -1;
        let result = {
            key: indexKey,
            bool: bool
        };
        if (!array || array.length == 0 || !key) return result;
        for (let i of array) {
            indexKey++;
            if (i[key] === value && i[key1] === value1) {
                result.bool = true;
                result.key = indexKey;
                return result;
            }
        }
        return result;
    }
    checkMultiIfExist(array: Array<any>, key1: string, value1: any, key2: string, value2: any, key3: string, value3: any): Exist {
        let bool = false;
        let indexKey = -1;
        let result = {
            key: indexKey,
            bool: bool
        };
        if (!array || array.length == 0 || !key1 || !key2) return result;
        for (let i of array) {
            indexKey++;
            if (i[key1] === value1 && i[key2] === value2 && i[key3] === value3) {
                result.bool = true;
                result.key = indexKey;
                return result;
            }
        }
        return result;
    }

    scrollTop() {
        //let element: HTMLElement = document.getElementById('corarl-scroll-up') as HTMLElement;
        //element.scrollTop;
        window.scrollTo(0, 0);
    }

    toUTCDate(date: Date): Date {
        date = new Date(date);

        let nowUtc = new Date(date.getTime() - (date.getTimezoneOffset() * 60000));//convert to UTC
        return nowUtc;
    }

    //convertToUTCDate(date: Moment): Moment {
    //    date = date ? date : moment();
    //    let d = new Date(date.toString());

    //    let nowUtc = new Date(d.getTime() - (d.getTimezoneOffset() * 60000));//convert to UTC
    //    return moment(nowUtc);
    //}


    toLocalDate(date: Moment): Date {
        date = date ? date : moment();
        let cDate = new Date(date.toString());
        return cDate;
    }
    // For rounding Digit of unit cost
    formatTrimValueUnitCost(amount: number): number {
        let result = amount.toFixed(this.roundingDigitUnitCost);
        return Number(result);
    }
    trimValueUnitCost(amount: number): string {
        return amount.toFixed(this.roundingDigitUnitCost);
    }
    // End

    // For rounding Digit of total
    trimValue(amount: number): string {
        return amount.toFixed(this.roundingDigit);
    }

    trimRoundValue(amount: number): number {
        let roundDigits = this.getDigitFormat();
        let amountFinal = Math.round(amount * roundDigits[this.roundingDigit]) / roundDigits[this.roundingDigit];
        return amountFinal;
        //let result = amount.toFixed(this.roundingDigit);
        //return Number(result);
    }
    trimRoundValueUnitCost(amount: number): number {
        let roundDigits = this.getDigitFormat();
        let amountFinal = Math.round(amount * roundDigits[this.roundingDigitUnitCost]) / roundDigits[this.roundingDigitUnitCost];
        return amountFinal;
        //let result = amount.toFixed(this.roundingDigit);
        //return Number(result);
    }
    // End

    getDigitFormat(): any {
        let roundDigits = { 1: 10, 2: 100, 3: 1000, 4: 10000, 5: 100000, 6: 1000000 };
        return roundDigits;
    }

    getTotalDays(startDate: Date, endDate: Date) {
        const oneDay = 24 * 60 * 60 * 1000;
        const diffDays = Math.round((endDate.getTime() - startDate.getTime()) / oneDay);
        return diffDays;
    }

    round(number: number, decimals: number): number {
        const factor = Math.pow(10, decimals);
        return Math.round(number * factor) / factor;
    }

    //Functionality for general use in total of list to dynamic display rounding from setting 
    formatTotalValue(value: number): string {
        if (!value || value === undefined) value = 0;
        let positive = "";
        var tenantRoundingDigit = this.appSession.tenant.accountCycle.roundingDigit;

        let roundNumber = tenantRoundingDigit;
        if (value < 0) {
            positive = "-";
        }
        var valueRounding = Number(value).toFixed(roundNumber);
        let array = valueRounding.toString().split(".");//convert number to array if it is decimal it will has 2 array 
        let number = array[0];
        let thousand_separator = '';
        switch (this.numberFormat) {//get numberFormat from appp session for comma, dot or space
            case "comma": {
                thousand_separator = ',';
                break;
            }
            case "dot": {
                thousand_separator = '.';
                break;
            }
            case "space": {
                thousand_separator = ' ';
                break;
            }
            default:
                thousand_separator = ',';
        };

        let reverse = number.toString().split('').reverse().join('');
        let thousands = reverse.match(/\d{1,3}/g);

        let result = thousands.join(thousand_separator).split('').reverse().join('');

        let prefix = '';
        if (Number.isInteger(value)) {// default if integer set .00
            var numberPrefix = 0;
            prefix = "." + numberPrefix.toFixed(roundNumber).toString().substring(2);
        } else {
            if (array.length > 1 && array[1].length == 1) {
                let str = "0." + array[1];
                prefix = "." + Number(str).toFixed(roundNumber).toString().substring(2);
            } else {
                let str = "0." + array[1];
                prefix = "." + Number(str).toFixed(roundNumber).toString().substring(2);
            }
        }
        return positive + result + prefix;
    }

    format_Number(value: number, digit?: number) {
        if (digit == undefined || digit < 0 || digit > 8) digit = 0;
        let digits = { 0: 1, 1: 10, 2: 100, 3: 1000, 4: 10000, 5: 100000, 6: 1000000, 7: 10000000, 8: 100000000 }
        let number = Math.round(value * digits[digit]) / digits[digit];
        let numbers = number.toFixed(digit).split(".");
        return numbers[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",") + (numbers.length > 1 ? "." + numbers[1] : '');
    }


    /******************************************************
     * Functionality for merge 2 arrays with no duplicate
     ******************************************************/
    public mergeArrayNoneDuplicate(array1: Array<any>, array2: Array<any>, compareValueArray1: string, compareValueArray2: string): Array<any> {
        if (!array1) array1 = [];
        if (!array2) array2 = [];
        let list = array1.concat(array2);
        let filteredArr = list.reduce((acc, current) => {
            let x = acc.find(item => item[compareValueArray1] === current[compareValueArray2]);
            if (!x) {
                return acc.concat([current]);
            } else {
                return acc;
            }
        }, []);

        let result = filteredArr;
        return result;
    }

    public trackByFn(index, item) {
        return index;//item ? item.id : index; // unique id corresponding to the item
    }

    /****************************************************
     * Functionality for Do Nested Group 
     * @param seq Array of Input
     * @param keys Key of properties to group 
     *****************************************************/
    nestGroup(seq: Array<any>, keys: Array<string>) {
        if (!keys.length) {
            return seq;
        }
        const [first, ...rest] = keys;
        return _.mapValues(_.groupBy(seq, first), (value) => {
            let result = this.nestGroup(value, rest);
            return result;
        });
    }
    public setMinHeightTable(container: string = "", height = 0) {
        setTimeout(() => {

            let selector = container == "" ? '.ui-table-scrollable-body' : container + " " + '.ui-table-scrollable-body';
            let HTMLElement = Array.from(document.querySelectorAll(selector));
            if (HTMLElement) {
                HTMLElement.forEach(x => {
                    let xi = x as HTMLElement;
                    if (xi.style) {
                        xi.style.minHeight = height == 0 ? this.innerHeight + 'px' : height + 'px';
                    }
                    //x = xi;
                });
            }
            //if (HTMLElement && HTMLElement.style) {
            //    HTMLElement.style.minHeight = this.innerHeight + 'px';
            //}


            //let HTMLElementTableVirtualScroll = (document.querySelector('.ui-table-virtual-scroller') as HTMLElement);
            //let headerTable = (document.querySelector('.ui-table-scrollable-header') as HTMLElement);
            //let footerTable = (document.querySelector('.ui-table-scrollable-footer') as HTMLElement);
            //let totalFooter = 0, totalHeader = 0;
            //if (footerTable && footerTable.offsetHeight > 0) {
            //    totalFooter = footerTable.offsetHeight - this.defaultTR_TH_Height;//default height is 39
            //}
            //if (headerTable && headerTable.offsetHeight > 0) {
            //    totalHeader = headerTable.offsetHeight - this.defaultTR_TH_Height;//default height is 39
            //}
            //if (HTMLElementTableVirtualScroll && HTMLElementTableVirtualScroll.style) {
            //    //HTMLElementTableVirtualScroll.style.height = this.innerHeight - totalHeader - totalFooter + 'px';
            //    let height = parseFloat(HTMLElementTableVirtualScroll.style.height);
            //    console.log(height);
            //    HTMLElementTableVirtualScroll.style.height = height + 1400 + 'px';
            //}
        }, 100);
    }

    oldpos: number = 0;
    newpos: number = 0;
    indexPage: number = 0;
    isLoadMore: boolean = false;
    onScroll(event: any) {
        let element = event.target as HTMLDivElement;
        this.oldpos = element.scrollTop;
        let pos = Math.ceil(element.scrollTop + element.offsetHeight);
        let max = element.scrollHeight;
        if (pos >= max && this.newpos < this.oldpos) {
            if (!this.isLoadMore) {
                this.isLoadMore = true;
                setTimeout(() => { this.isLoadMore = false; }, 600);

                let isLastPage = (this.indexPage + 1) * this.maxResultCount >= this.primengTableHelper.totalRecordsCount;
                if (!this.primengTableHelper.isLoading && !isLastPage) {
                    this.indexPage++;
                    this.onVirtulaScroll(event);
                }
            }
        }
        this.newpos = element.scrollTop;
    }

    onVirtulaScroll(event: any) {

    }

    bindVirtulaScrollEvent(maxCounts: number, selector?: string) {
        if (selector == undefined || selector == "") selector = ".virtual-scroll .ui-table-scrollable-body";
        let div = document.querySelector(selector) as HTMLDivElement;
        if (!div) return;
        div.style.minHeight = div.style.maxHeight;
        this.indexPage = 0;
        this.primengTableHelper.totalRecordsCount = maxCounts;
        div.removeEventListener("scroll", (e) => this.onScroll(e))
        div.addEventListener("scroll", (e) => this.onScroll(e));
    }

}

export class Exist {
    bool: boolean;
    key: number;
}

export abstract class PdfPreviewComponentBase extends AppComponentBase{

    private http: HttpClient;
    private _tokenService: TokenService;

    constructor(injector: Injector) {
        super(injector);
        this.http = injector.get(HttpClient);
        this._tokenService = injector.get(TokenService);
    }

    showPreview(url: string) {
        this.primengTableHelper.showLoadingIndicator();
        this.http.get(
            url,
            {
                headers: { 'Authorization': `Bearer ${this._tokenService.getToken()}` },
                responseType: 'blob'
            })
            .pipe(finalize(() => { this.primengTableHelper.hideLoadingIndicator() }))
            .subscribe((response: Blob) => {
                let objectUrl = window.URL.createObjectURL(response);
                let win = window.open(objectUrl);
                win.print();
            });
    }

    downloadPdf(url: string, downloadName?: string) {
        this.primengTableHelper.showLoadingIndicator();
        this.http.get(
            url,
            {
                headers: { 'Authorization': `Bearer ${this._tokenService.getToken()}` },
                responseType: 'blob'
            })
            .pipe(finalize(() => { this.primengTableHelper.hideLoadingIndicator() }))
            .subscribe((response: Blob) => {
                let objectUrl = window.URL.createObjectURL(response);
                let anchor = document.createElement("a");
                anchor.href = objectUrl;
                anchor.download = downloadName ? downloadName : moment().format("YYYY-MM-DD-HH-mm-ss") + ".pdf";
                anchor.click();
            });
    }
}


export abstract class GalleryComponentBase extends AppComponentBase {

    private http: HttpClient;
    private _tokenService: TokenService;

    blankItemImageUrl: string = './assets/images/blank-item.png';
    loading: boolean;

    constructor(injector: Injector) {
        super(injector);
        this.http = injector.get(HttpClient);
        this._tokenService = injector.get(TokenService);
    }

    upload(file: File, uploadFrom: number, onSuccess?: (result: any) => void) {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('fileType', file.type);
        formData.append('fileName', file.name);
        formData.append('uploadFrom', `${uploadFrom}`);

        const url = AppConsts.remoteServiceBaseUrl + "/Gallery/Upload";
        const options = {
            headers: new HttpHeaders({
                'Authorization': `Bearer ${this._tokenService.getToken()}`
            }),
        }

        this.loading = true;
        this.http.post(url, formData, options,)
            .pipe(finalize(() => { this.loading = false; }))
            .subscribe((response: any) => {
                if (response.success) {
                    if (onSuccess) onSuccess(response.result);
                }
            },
                err => {
                    this.message.error(err.message);
                });
    }

    download(galleryId: string, responeType: any, onSuccess?: (result: any) => void) {
        this.loading = true;

        this.http.get(
            AppConsts.remoteServiceBaseUrl + "/Gallery/Index?id=" + galleryId,
            {
                headers: { 'Authorization': `Bearer ${this._tokenService.getToken()}` },
                responseType: responeType
            })
            .pipe(finalize(() => { this.loading = false; }))
            .subscribe((response: any) => {
                if (onSuccess) onSuccess(response);
            },
            err => {
                this.message.error(err.message);
            });
    }
    showPreview(url: string) {
        this.primengTableHelper.showLoadingIndicator();
        this.http.get(
            url,
            {
                headers: { 'Authorization': `Bearer ${this._tokenService.getToken()}` },
                responseType: 'blob'
            })
            .pipe(finalize(() => { this.primengTableHelper.hideLoadingIndicator() }))
            .subscribe((response: Blob) => {
                let objectUrl = window.URL.createObjectURL(response);
                let win = window.open(objectUrl);
                win.print();
            },
                err => {
                    this.message.error(err.message);
                });
    }
}
