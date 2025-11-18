import {
    Component, OnInit, ElementRef, ViewChild,
    ViewEncapsulation, Injector, Input, Output, EventEmitter
} from '@angular/core';
import { UserGroupServiceProxy, GetListUserGroupInput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { Subject } from 'rxjs';
import { distinctUntilChanged, debounceTime, finalize } from 'rxjs/operators';

@Component({
    selector: 'user-group-combo',
    template: `
        <ng-select [items]="userGroupLists"
                   bindLabel="label"
                   [multiple]="isMultiple"
                   bindValue="value"
                   [clearable]="false"
                   [loading]="loading"
                   (search)="changed($event)"   
                   [virtualScroll]="true"
                   (scrollToEnd)="onScrollToEnd()"
                   [(ngModel)]="selectedUserGroup"
                   [ngClass]="{'select-error': isValidate}"
                   placeholder="{{l('SelectUserGroup')}}"
                   (change)="selectedChange($event)">
        </ng-select>
    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class UserGroupComboComponent extends AppComponentBase implements OnInit {
    loading: boolean;
    @Input() isMultiple: boolean = false;
    searchable: boolean = true;
    userGroupLists: Array<any>;
    filter: GetListUserGroupInput;
    @Input() selectedUserGroup: string;
    @Input() isValidate: boolean = false;
    @Input() isOnlyLocation: boolean;
    @Output() selectedUserGroupChange: EventEmitter<any> = new EventEmitter<any>();
    totalCount: number;
    modelChanged: Subject<string> = new Subject<string>();    
    constructor(
        private _UserGroupService: UserGroupServiceProxy,
        injector: Injector) {
        super(injector);
        this.modelChanged.pipe(
            debounceTime(this.debounceTime), // wait debounceTime after the last event before emitting last event
            distinctUntilChanged() // only emit if value is different from previous value
        ).subscribe(res => this.getList(res));
    }

    ngOnInit(): void {
        let self = this;
        self.filter = new GetListUserGroupInput();
    
        this.selectedUserGroup = this.selectedUserGroup ? String(this.selectedUserGroup) : undefined;
        this.getList();
    }

    changed(text: string) {
        this.modelChanged.next(text);
    }

    onScrollToEnd() {
        //console.log('fetch');
        if (this.userGroupLists.length < this.totalCount) {
            this.fetchMore();
        }
    }

    private fetchMore() {
        this.filter.skipCount = this.userGroupLists.length;
        this.getList();
    }

    public selectedChange(event) {

        this.selectedUserGroupChange.emit(event);
    }

    private getList(value?: string): void {
        this.filter.filter = value;
        this.filter.isActive = true;
        this.filter.isLocation = this.isOnlyLocation;
        this.loading = true;
        this._UserGroupService.find(this.filter)
            .pipe(finalize(() => this.loading = false))
            .subscribe(result => {
                let arrayList = [];
                this.totalCount = result.totalCount;
                result.items.map(item => {
                    arrayList.push({
                        label: item.name,
                        value: item.id.toString(),
                        obj: item
                    });
                });
                this.userGroupLists = arrayList;
            });
    }
    
}

