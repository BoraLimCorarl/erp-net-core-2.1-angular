import {
    Component, OnInit, ElementRef, ViewChild,
    ViewEncapsulation, Injector, Input, Output, EventEmitter
} from '@angular/core';
import { CommonLookupServiceProxy, FindUsersInput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, finalize } from 'rxjs/operators';


@Component({
    selector: 'member-combo',
    template: `
        <ng-select [items]="memberLists"
                   bindLabel="label"
                   [multiple]="isMultiple"
                   bindValue="value"
                   [virtualScroll]="true"
                   (search)="changed($event)"
                   (scrollToEnd)="onScrollToEnd()"
                   [clearable]="clearable"
                   [loading]="loading"
                   [(ngModel)]="selectedMember"
                   [ngClass]="{'select-error': isValidate}"
                   [placeholder]="placeholder"
                   (change)="selectedChange($event)">
        </ng-select>
    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class MemberComboComponent extends AppComponentBase implements OnInit {
    
    @Input() isMultiple: boolean = false;
    searchable: boolean = true;
    memberLists: Array<any>;
    filter: FindUsersInput;
    @Input() clearable: boolean = false;
    @Input() selectedMember: any;
    @Input() isValidate: boolean = false;
    @Input() placeholder: string = this.l('SelectMember');
    @Output() selectedMemberChange: EventEmitter<any> = new EventEmitter<any>();
    @Output() getSelectedMemberChange: EventEmitter<any> = new EventEmitter<any>();//get property value
    totalCount: number;
    modelChanged: Subject<string> = new Subject<string>();    
    loading: boolean;

    constructor(
        private _memberService: CommonLookupServiceProxy,
        injector: Injector) {
        super(injector);
        this.modelChanged.pipe(
            debounceTime(this.debounceTime), // wait debounceTime after the last event before emitting last event
            distinctUntilChanged() // only emit if value is different from previous value
        ).subscribe(res => this.getList(res));
    }

    ngOnInit(): void {
        let self = this;
        self.filter = new FindUsersInput();
        //this.selectedMember = this.selectedMember != undefined || this.selectedMember != null || this.selectedMember != "" ? this.selectedMember : undefined;
        this.getList();
    }

    changed(text: string) {
        this.modelChanged.next(text);
    }

    onScrollToEnd() {
        //console.log('fetch');
        if (this.memberLists.length < this.totalCount) {
            this.fetchMore();
        }
    }
    
    private fetchMore() {
        this.filter.skipCount = this.memberLists.length;
        this.getList();
    }

    public selectedChange(event) {
        this.selectedMemberChange.emit(event);
        this.getSelectedMemberChange.emit(this.selectedMember);
    }

    getList(value?: string): void {
        this.filter.filter = value;
        this.loading = true;
        this._memberService.findUserForUserGroup(this.filter)
            .pipe(finalize(() => this.loading = false))
            .subscribe(result => {
                let arrayList = [];
                result.items.map(item => {
                    arrayList.push({
                        label: item.userName,
                        value: item.id,
                        obj: item
                    });
                });
                this.memberLists = arrayList;
            });
    }
    
}

