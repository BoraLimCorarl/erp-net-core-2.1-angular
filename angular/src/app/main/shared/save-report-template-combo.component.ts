import {
    Component, OnInit, ElementRef, ViewChild,
    ViewEncapsulation, Injector, Input, Output, EventEmitter
} from '@angular/core';
import { ReportTemplateServiceProxy, GetReportFindTemplateInput, ReportType } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, finalize } from 'rxjs/operators';

@Component({
    selector: 'save-report-template-combo',
    template: `
        <ng-select [items]="reportLists"
                   bindLabel="label"
                   [multiple]="isMultiple"
                   (search)="changed($event)"   
                   [virtualScroll]="true"
                   (scrollToEnd)="onScrollToEnd()"
                   [loading]="loading"
                   bindValue="value"
                   [(ngModel)]="selectedSaveTemplate"
                   [ngClass]="{'select-error': isValidate}"
                   placeholder="{{l('Select')}}"
                   (change)="selectedChange.emit(selectedSaveTemplate)">
        </ng-select>
    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class ReportSaveTemplateComboComponent extends AppComponentBase implements OnInit {

    @Input() isMultiple: boolean = false;
    searchable: boolean = true;
    reportLists: Array<any>;
    filter: GetReportFindTemplateInput;
    @Input() filterReportType: ReportType[];
    @Input() selectedSaveTemplate: any;
    @Input() isValidate: boolean = false;
    @Output() selectedChange: EventEmitter<any> = new EventEmitter<any>();
    modelChanged: Subject<string> = new Subject<string>();    
    totalCount: number;
    loading: boolean;
    constructor(
        private _reportTemplateService: ReportTemplateServiceProxy,
        injector: Injector) {
        super(injector);
        this.modelChanged.pipe(
            debounceTime(this.debounceTime), // wait debounceTime after the last event before emitting last event
            distinctUntilChanged() // only emit if value is different from previous value
        ).subscribe(res => this.getList(res));
    }

    changed(text: string) {
        this.modelChanged.next(text);
    }

    onScrollToEnd() {
        //console.log('fetch');
        if (this.reportLists.length <= this.totalCount) {
            this.fetchMore();
        }
    }

    private fetchMore() {
        this.filter.skipCount = this.reportLists.length;
        this.getList();
    }


    ngOnInit(): void {
        let self = this;
        self.filter = new GetReportFindTemplateInput();
        self.filter.maxResultCount = this.maxResultCount;        
        this.selectedSaveTemplate = this.selectedSaveTemplate ? String(this.selectedSaveTemplate) : undefined;
        this.getList();
    }

    getList(filter?: string): void {
        this.filter.filter = filter;
        this.filter.reportType = this.filterReportType;
        this.loading = true;
        this._reportTemplateService.find(this.filter).pipe(finalize(() => this.loading = false)).subscribe(result => {
            let arrayList = [];
            this.totalCount = result.totalCount;
            result.items.map(item => {
                arrayList.push({
                    label: item.templateName,
                    value: item.id.toString()
                });
            });
            this.reportLists = arrayList;
        });
    }
    
}

