import {
    Component, ElementRef, ViewChild,
    Injector, Input, Output, EventEmitter
} from '@angular/core';

import { AppComponentBase } from '@shared/common/app-component-base';

@Component({
    selector: 'footer-modal',
    template: `<div class="form-actions modal-footer">

        <button type="button" *ngIf="isUpdate && isShowSaveButton" class="btn btn-primary"
                [buttonBusy]="saving"
                [busyText]="l('SavingWithThreeDot')"
                (click)="onSubmitSaveClose()">
            <i class="fa fa-save"></i>
            {{saveTitle}}
        </button>

         <button *ngIf="isFomulaCode" type="button"                    
                    [buttonBusy]="saving"
                    [busyText]="l('SavingWithThreeDot')"
                    (click)="onSubmitSaveUpdateItemCode()"
                    class="btn btn-primary blue sm-grow-1"
                    [disabled]="saving">
                <i class="fa fa-save"></i>
                <span>{{l("SaveAndUpdateItemCode")}}</span>
            </button>


        <div *ngIf="isCreate && isShowSaveButton">
            <button type="button" class="btn btn-primary"
                    (click)="onSubmitSaveClose()"
                    [buttonBusy]="saving"
                    [busyText]="l('SavingWithThreeDot')"
                    [disabled]="saving">
                    <i class="fa fa-save"></i>
                   {{l("SaveClose")}}
            </button>
			<button type="button" class="btn btn-primary"
                    (click)="onSubmitSaveNew()"
                    [buttonBusy]="saving"
                    [busyText]="l('SavingWithThreeDot')"
                    [disabled]="saving">
                    <i class="fa fa-save"></i>
                   {{l("SaveNew")}}
            </button>
		</div>

    </div>`
})
export class FooterModalComponent extends AppComponentBase{

    @ViewChild('footerModal') taxComboboxElement: ElementRef;    
    @Output() saveNew: EventEmitter<boolean> = new EventEmitter<boolean>();
    @Output() saveClose: EventEmitter<boolean> = new EventEmitter<boolean>();
    @Output() saveUpdateItemCode: EventEmitter<boolean> = new EventEmitter<boolean>();
    @Input() saveTitle: string = this.l("Save");
    @Input() isCreate: boolean = false;
    @Input() isUpdate: boolean = false;
    @Input() isShowSaveButton: boolean = true;
    @Input() saving: boolean;
    @Input() isFomulaCode: boolean; 

    constructor(injector: Injector) {
        super(injector)
    }
    
    public onSubmitSaveClose(): void {
        this.saveClose.emit();
    }

    public onSubmitSaveNew(): void {
        this.saveNew.emit();
    }
    onSubmitSaveUpdateItemCode():void{
        this.saveUpdateItemCode.emit();
    }
}

