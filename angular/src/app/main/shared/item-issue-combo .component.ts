import {
    Component, OnInit, ElementRef, ViewChild,
    ViewEncapsulation, Injector, Input, Output, EventEmitter
} from '@angular/core';
import { ItemIssueServiceProxy, GetListItemIssueInput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';

import { finalize, debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { Subject } from 'rxjs';

@Component({
    selector: 'item-issue-combo',
    template: `
        <div *ngIf="!isMultiSelect">
            <ng-select [items]="arrayList"
                       [ngClass]="{'select-error': isValidate}"
                       [loading]="loading"
                       (search)="changed($event)"
                       [placeholder]="placeholder"
                        bindLabel="label"
                        bindValue="value"
                        [virtualScroll]="true"
                        (scrollToEnd)="onScrollToEnd()"
                       (change)="updateSelected($event)"
                       [(ngModel)]="selectedItemIssue">
            </ng-select>
        </div>
        <div *ngIf="isMultiSelect">
            <ng-select [items]="arrayList"
                       [ngClass]="{'select-error': isValidate}"
                       [multiple]="true"
                        bindLabel="label"
                        bindValue="value"
                        [loading]="loading"
                        (search)="changed($event)"
                        [virtualScroll]="true"
                        (scrollToEnd)="onScrollToEnd()"
                       (change)="updateSelected($event)"
                       [placeholder]="placeholder"
                       [(ngModel)]="selectedItemIssue">
            </ng-select>
        </div>
    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class ItemIssueComboComponent extends AppComponentBase implements OnInit {
    loading: boolean;
    arrayList: Array<any>;
    filter: GetListItemIssueInput;
    @Input() isMultiSelect: boolean = false;
    @Input() selectedItemIssue: any;
    @Input() placeholder: string = this.l('SelectItemReceiptNo');
    @Input() isValidate: boolean = false;
    @Output() selectedItemIssueChange: EventEmitter<any> = new EventEmitter<any>();
    @Output() getItemIssueObjChange: EventEmitter<any> = new EventEmitter<any>();
    modelChanged: Subject<string> = new Subject<string>();
    totalCount: number;
    constructor(
        private _issueService: ItemIssueServiceProxy,
        injector: Injector) {
        super(injector);
        this.modelChanged.pipe(
            debounceTime(this.debounceTime), // wait debounceTime after the last event before emitting last event
            distinctUntilChanged() // only emit if value is different from previous value
        ).subscribe(res => this.initItemReceipt(res));
    }

    changed(text: string) {
        this.modelChanged.next(text);
    }

    ngOnInit(): void {
        this.filter = new GetListItemIssueInput();
        this.filter.maxResultCount = this.maxResultCount;
        this.filter.fromDate = null;
        this.filter.toDate = null;
        this.initItemReceipt();
    }

    onScrollToEnd() {
        //console.log('fetch');
        if (this.arrayList.length <= this.totalCount) {
            this.fetchMore();
        }
    }

    private fetchMore() {
        this.filter.skipCount = this.arrayList.length;
        this.initItemReceipt();
    }

    private initItemReceipt(value?: string): void {
        this.filter.filter = value;
        this.loading = true;
        this._issueService.find(this.filter).pipe(finalize(() => this.loading = false)).subscribe(result => {
            let arrayList = [];
            this.totalCount = result.totalCount;
            result.items.map(item => {
                arrayList.push({
                    label: item.journalNo,
                    value: item.id,
                    obj: item
                });
            });
            this.arrayList = arrayList;
        });
    }

    updateSelected(option: any): void {
        this.selectedItemIssueChange.emit(this.selectedItemIssue);
        this.getItemIssueObjChange.emit(option);
    }
    
}

