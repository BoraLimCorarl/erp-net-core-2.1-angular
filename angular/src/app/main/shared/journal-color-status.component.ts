import {
    Component, OnInit, ElementRef, ViewChild,
    ViewEncapsulation, Injector, Input, Output, EventEmitter
} from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';

@Component({
    selector: 'journal-color-status',
    template: `
        <span dropdown class="dropdown cursor-pointer">
            <span class="m-badge m-badge--success m-badge--wide" dropdownToggle
                [ngClass]="{'draft': statusCode == 1, 'publish': statusCode == 2, 'void': statusCode == 3, 'close-status': statusCode == 4}">
                <span *ngIf="statusCode == 1">{{l("Draft")}}</span>
                <span *ngIf="statusCode == 2">{{l("Publish")}}</span>
                <span *ngIf="statusCode == 3">{{l("Void")}}</span>
                <span *ngIf="statusCode == 4">{{l("Close")}}</span>
<div *ngIf="false">
                &nbsp;
                <i class="fa fa-angle-down"
                    *ngIf="(statusCode == 2 && canDraft) || (statusCode != 2 && statusCode != 3 && statusCode != 4 && canPublish) || (statusCode != 3 && canVoid) || (statusCode != 4 && canClose) || showMore"></i>
</div>
            </span>

<div *ngIf="false">

            <div *ngIf="(statusCode == 2 && canDraft) || (statusCode != 2 && statusCode != 3 && statusCode != 4 && canPublish) || (statusCode != 3 && canVoid) || (statusCode != 4 && canClose)">
                <ul class="dropdown-menu" *dropdownMenu>
                    <li *ngIf="statusCode == 2 && canDraft" (click)="draft()">
                        <a href="javascript:;">
                            <i class="icon-info"></i>
                            {{l("Draft")}}
                        </a>
                    </li>
                    <li *ngIf="statusCode != 2 && statusCode != 3 && statusCode != 4 && canPublish" (click)="publish()">
                        <a href="javascript:;">
                            <i class="icon-check"></i>
                            {{l("Publish")}}
                        </a>
                    </li>
                    <li *ngIf="statusCode != 3 && canVoid" (click)="void()">
                        <a href="javascript:;">
                            <i class="icon-ban icons"></i>
                            {{l("Void")}}
                        </a>
                    </li>
                    <li *ngIf="statusCode != 4 && canClose" (click)="close()">
                        <a href="javascript:;">
                           <i class="icon-close"></i>
                            {{l("Close")}}
                        </a>
                    </li>
                </ul>
            </div>
</div>
        </span>
    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class JournalColorStatusComponent extends AppComponentBase implements OnInit {
    
    searchable: boolean = true;
    @Input() index: number;
    @Input() params: any;
    @Input() showMore: boolean = false;//for display icon dropdown 
    @Input() statusCode: number;
    @Input() canDraft: boolean = false;
    @Input() canPublish: boolean = false;
    @Input() canVoid: boolean = false;
    @Input() canClose: boolean = false;
    @Output() closeEvent: EventEmitter<any> = new EventEmitter<any>();
    @Output() publishEvent: EventEmitter<any> = new EventEmitter<any>();
    @Output() draftEvent: EventEmitter<any> = new EventEmitter<any>();
    @Output() voidEvent: EventEmitter<any> = new EventEmitter<any>();
    constructor(injector: Injector) {
        super(injector)
    }

    ngOnInit(): void {
        //@todo 
    }

    void() {
        this.voidEvent.emit();
    }
    publish() {
        this.publishEvent.emit();
    }
    draft() {
        this.draftEvent.emit();
    }
    close() {
        this.closeEvent.emit();
    }
}

