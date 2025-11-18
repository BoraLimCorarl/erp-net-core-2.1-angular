import { Component, ViewChild, Injector, Output, EventEmitter, ElementRef, OnInit, Input } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap';

import { LotServiceProxy, CreateLotInput, UpdateLotInput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { NgForm } from '@angular/forms';
import { finalize } from 'rxjs/operators';

@Component({
    selector: 'editLotModal',
    templateUrl: './edit-lot-modal.component.html',
    styleUrls: ['./lots.component.css']
})
export class EditLotModalComponent extends AppComponentBase implements OnInit{

    textPlaceholder: string = this.l("SelectLot");
    @ViewChild('nameInput') nameInput: ElementRef;
    @ViewChild('editLotModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    active: boolean = false;
    saving: boolean = false;
    id: number;
    phoneNumberError: boolean = true;
    isSubmitted: boolean = false;
    model: CreateLotInput;
    modelEdit: UpdateLotInput;
    constructor(
        injector: Injector,
        private _lotService: LotServiceProxy
    ) {
        super(injector);
    }

    public ngOnInit() {
        this.modelEdit = new UpdateLotInput();
        this.model = new CreateLotInput();
    }

    public show(params: any) {
        this.active = true;
        this.id = params.id;
        this.model.lotName = params.lotName;
        this.model.locationId = params.locationId;       
        this.modal.show();
    }
    locationChange(id) {

        this.model.locationId = id;
    }
    public onShown(): void {
       // $(this.nameInput.nativeElement).focus();
    }

    private save(form, bool: boolean): void {
        this.saving = true;
        this.modelEdit.locationId = this.model.locationId;
        this.modelEdit.lotName = this.model.lotName;
        this.modelEdit.id = this.id;
        this._lotService.update(this.modelEdit)
            .pipe(finalize(() => this.saving = false))
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.modalSave.emit(null);
                if (bool) {
                    this.reset(form);
                } else {
                    this.close(form);
                }
            });
    }

    close(form: NgForm): void {
        this.active = false;
        this.modal.hide();
        this.reset(form);
    }

    onSubmit(form: NgForm, bool: boolean) {
        this.isSubmitted = true;
        if (form.valid) {
            this.save(form, bool);
        }
    }

    private reset(form: NgForm) {
        form.reset();
        this.model = new CreateLotInput();
        this.isSubmitted = false;
        
    }

}
