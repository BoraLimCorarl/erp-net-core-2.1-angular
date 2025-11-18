import {
    Component, OnInit, ElementRef, ViewChild,
    ViewEncapsulation, Injector, Input, Output, EventEmitter
} from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';

@Component({
    selector: 'publish-draft-status-combo',
    template: `
        <span class="btn-group dropdown" dropdown>
    <!--todo remove to have draft and publish-->
    <button dropdownToggle class="btn btn-sm btn-primary"
            [ngClass]="{'draft': status == 1, 'publish': status == 2}">
        {{label}}
    </button>
    <span *ngIf="false">
            <button dropdownToggle class="dropdown-toggle btn btn-sm btn-primary"
                    [ngClass]="{'draft': status == 1, 'publish': status == 2}">
                {{label}}
            </button>
            <ul class="dropdown-menu" *dropdownMenu>
                <li>
                    <a href="javascript:;" (click)="updateSelected(l('Draft'), 1)">
                        <i class="fa fa-" [ngClass]="{'icon-check-square-o': status == 1}"></i> {{l('Draft')}}
                    </a>
                </li>
                <li>
                    <a href="javascript:;" (click)="updateSelected(l('Publish'), 2)">
                        <i class="fa fa-" [ngClass]="{'icon-check-square-o': status == 2}"></i> {{l('Publish')}}
                    </a>
                </li>
            </ul>
        </span>
        </span>
    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class PublishDraftStatusComboComponent extends AppComponentBase implements OnInit {
    @Input() label: string = this.l('Publish');
    @Input() status: number;
    @Output() selectedChange: EventEmitter<any> = new EventEmitter<any>();
    constructor(injector: Injector) {
        super(injector)
    }

    ngOnInit(): void {
        //@todo 
    }


    updateSelected(label: string, status: number): void {
        this.status = status;
        this.label = label;
        this.selectedChange.emit(this.status);
    }
}

